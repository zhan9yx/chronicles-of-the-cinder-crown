/**
 * @file src/content/packs/fauna/town_artisans_and_merchants_npcs/npcsA.js
 * Three articulated living-town artisan, tavern & arcane scholar NPCs
 * (`vs = 0.025m..0.026m`):
 *   1. `npc_town_master_blacksmith` (`kingdom_morningstar`, `blacksmith`, vs = 0.025m)
 *   2. `npc_town_tavern_innkeeper` (`kingdom_morningstar`, `innkeeper`, vs = 0.025m)
 *   3. `npc_town_silver_spire_archmage` (`silver_spire_academy`, `archmage`, vs = 0.026m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildNpcEntry,
  buildTownNpcRig,
  hash3,
  makeEyeSockets,
} from './npcRigKit.js';

// ============================================================================
// 1. Master Blacksmith (`kingdom_morningstar`, vs = 0.025m)
//    Broad muscular smith in thick leather forge apron, rolled linen sleeves,
//    braided dark beard & brass belt tongs.
//    Materials: ['fabric', 'fur', 'brass', 'iron', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const BLACKSMITH_ID = 'npc_town_master_blacksmith';
const BS_VS = 0.025;
const BS_MATS = Object.freeze(['fabric', 'fur', 'brass', 'iron', 'skin_living', 'eye_cornea']);
const BS_HEAD_PIVOT_Y = 56;
const BS_EYE_Y = 60;
const BS_EYE_Z = 4;

const BS_PAL = Object.freeze({
  linenLit: paint('silk', 0xe2dac8, { variance: 0.04 }),
  linenMid: paint('silk', 0xc9beaa, { variance: 0.05 }),
  linenShade: paint('silk', 0x9e927f, { variance: 0.05 }),
  apronLit: paint('fur', 0x6b4428, { variance: 0.05 }),
  apronMid: paint('fur', 0x4d2f1a, { variance: 0.05 }),
  apronSoot: paint('fur', 0x2b1b12, { variance: 0.06 }),
  beltDark: paint('fur', 0x362113, { variance: 0.04 }),
  bootLeather: paint('fur', 0x3a261a, { variance: 0.05 }),
  trouserSlate: paint('fur', 0x423d3a, { variance: 0.05 }),
  beardDark: paint('fur', 0x2f211a, { variance: 0.05 }),
  beardMid: paint('fur', 0x453126, { variance: 0.06 }),
  beardHi: paint('fur', 0x5c4234, { variance: 0.05 }),
  brassLit: paint('metal', 0xf0c95e, { variance: 0.04 }),
  brassMid: paint('metal', 0xc4932e, { variance: 0.05 }),
  brassDeep: paint('metal', 0x8a6118, { variance: 0.05 }),
  ironLit: paint('metal', 0x8c97a6, { variance: 0.05 }),
  ironMid: paint('metal', 0x525b68, { variance: 0.05 }),
  ironDark: paint('metal', 0x2f353d, { variance: 0.05 }),
  skinLit: paint('plaster', 0xdca580, { variance: 0.04 }),
  skinShade: paint('plaster', 0xb87f5d, { variance: 0.04 }),
});

const BS_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.425, y: 0, z: -0.2 }),
  max: Object.freeze({ x: 0.425, y: 1.725, z: 0.2 }),
});

const BS_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.9,
  sway: 0.04,
  lateral: 0.02,
  counter: 0.05,
  crestLag: 0.08,
  breathHz: 0.3,
  breath: 0.01,
  curiosity: 0.16,
  windup: 0.42,
  strike: 0.2,
  recovery: 0.44,
});

const BS_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.85, 0.56, 0.28]),
});

const BS_EYE_SOCKETS = makeEyeSockets({
  eyeY: BS_EYE_Y,
  eyeZ: BS_EYE_Z,
  headPivotY: BS_HEAD_PIVOT_Y,
  vs: BS_VS,
  irisHex: '#c97e38',
  eyelidHex: '#b37b5a',
});

const BS_SPECIES = Object.freeze({
  clade: 'human_town_artisan',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'GuildMaster',
});

export const BLACKSMITH_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'blacksmith_morningstar_leather',
    look: Object.freeze({ form: 'classic_leather', polity: 'kingdom_morningstar' }),
    summaryZh: '晨星锻造宗师：厚实棕革打铁围裙、卷袖米白亚麻衫、黄铜束发胡须与腰挂火钳',
  }),
  Object.freeze({
    id: 'blacksmith_cinder_apron',
    look: Object.freeze({ form: 'cinder_forge', polity: 'kingdom_morningstar' }),
    summaryZh: '炭炉铁匠大师：深栗熏革围裙、灰麻工匠衬衫、暖棕编须与重型锻铁钳',
  }),
]);

export function buildMasterBlacksmithVisual(ctx = {}) {
  const isCinder = ctx.look?.form === 'cinder_forge';
  const shirtLit = isCinder ? paint('silk', 0xc8c0b8, { variance: 0.04 }) : BS_PAL.linenLit;
  const shirtMid = isCinder ? paint('silk', 0x9c948c, { variance: 0.05 }) : BS_PAL.linenMid;
  const apronMain = isCinder ? paint('fur', 0x5c2c24, { variance: 0.05 }) : BS_PAL.apronMid;
  const apronTop = isCinder ? paint('fur', 0x7a3d32, { variance: 0.05 }) : BS_PAL.apronLit;
  const beardMain = isCinder ? paint('fur', 0x6b3e24, { variance: 0.05 }) : BS_PAL.beardMid;
  const beardLight = isCinder ? paint('fur', 0x8f5634, { variance: 0.05 }) : BS_PAL.beardHi;

  return buildTownNpcRig({
    id: BLACKSMITH_ID,
    voxelSizeMeters: BS_VS,
    ctx,
    motionProfile: BS_MOTION_PROFILE,
    materialKeys: BS_MATS,
    eyeSockets: BS_EYE_SOCKETS,
    speciesTaxonomy: BS_SPECIES,
    sculpt(part) {
      // 1. Torso: broad barrel chest, linen shirt, thick soot-dusted leather apron, brass belt tongs (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 14, -10], [15, 58, 12], 'fabric', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Broad muscular upper torso in cream rolled-sleeve linen shirt
        superellipsoid(0.5, 46.5, 0.2, 9.2, 8.6, 5.8, 2.35, (x, y, z) => (
          y >= 51 || z >= 3 ? shirtLit(x, y, z) : z <= -3 ? BS_PAL.linenShade(x, y, z) : shirtMid(x, y, z)
        ), 'fabric');
        // Sturdy core waist and hips beneath apron
        superellipsoid(0.5, 36.5, 0.0, 7.6, 5.8, 5.2, 2.3, shirtMid, 'fabric');
        superellipsoid(0.5, 29.5, 0.0, 8.0, 4.8, 5.5, 2.35, BS_PAL.trouserSlate, 'fur');
        // Crisp open linen shirt neck collar below chin (inset stem avoids head-neck Z-fighting)
        ellipsoid(0.5, 53.5, -0.2, 5.0, 1.6, 4.2, shirtLit, 'fabric');
        box(-1, 51, -1, 2, 55, 2, shirtMid, 'fabric');

        // Thick sculpted LEATHER FORGE APRON bib & long protective skirt (y = 15..51)
        box(-5, 33, 5, 6, 51, 7, (x, y, z) => {
          const edge = Math.abs(x - 0.5) >= 4.4;
          const soot = y < 38 ? 0.4 : 0;
          if (edge) return BS_PAL.beltDark(x, y, z);
          if (soot > 0 && hash3(x, y, z, 11) < soot) return BS_PAL.apronSoot(x, y, z);
          return y >= 47 ? apronTop(x, y, z) : apronMain(x, y, z);
        }, 'fur');
        // Apron pocket across mid-chest with dark iron rivets
        box(-3, 40, 7, 4, 44, 8, apronTop, 'fur');
        box(-3, 44, 7, 4, 44, 8, BS_PAL.beltDark, 'fur');
        box(-3, 43, 8, -3, 43, 8, BS_PAL.ironLit, 'iron');
        box(4, 43, 8, 4, 43, 8, BS_PAL.ironLit, 'iron');

        // Flared heavy apron skirt front & wraps around thighs down to y = 15
        for (let y = 15; y <= 33; y += 1) {
          const t = (33 - y) / 18;
          const hw = 7.4 + 1.8 * t;
          const zF = Math.round(5.4 + 0.9 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const sootBand = t > 0.62 || (t > 0.35 && hash3(x, y, zF, 19) < 0.32);
            const rim = Math.abs(x - 0.5) >= hw - 0.9 || y === 15;
            const col = rim ? BS_PAL.beltDark : sootBand ? BS_PAL.apronSoot : apronMain;
            box(x, y, zF - 1, x, y, zF, col, 'fur');
          }
          // Partial leather hip flaps curving back
          for (const s of [-1, 1]) {
            const fx = s < 0 ? Math.round(0.5 - hw) : Math.round(0.5 + hw);
            box(fx - (s < 0 ? 0 : 1), y, -2, fx + (s < 0 ? 1 : 0), y, 4, t > 0.7 ? BS_PAL.apronSoot : apronMain, 'fur');
          }
        }

        // Crossed leather apron shoulder harness straps wrapping over chest & back X
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.5, 50.0, 5.4, 1.35],
              [0.5 + s * 5.2, 54.0, 0.2, 1.4],
              [0.5 - s * 4.2, 34.5, -5.6, 1.35],
            ],
            BS_PAL.beltDark,
            'fur',
          );
          // Brass buckle studs securing apron chest bib corners
          box(s < 0 ? -5 : 4, 49, 6, s < 0 ? -4 : 5, 50, 7, BS_PAL.brassLit, 'brass');
        }
        // Heavy iron center ring where rear leather harness crosses
        ellipsoid(0.5, 44.5, -5.6, 2.0, 2.0, 1.0, BS_PAL.ironLit, 'iron');

        // Wide thick leather forge belt & heavy forged brass buckle
        box(-8, 31, -6, 9, 34, 7, BS_PAL.beltDark, 'fur');
        box(-2, 31, 6, 3, 34, 8, (x, y, z) => (
          Math.abs(x - 0.5) <= 0.8 && (y === 32 || y === 33) ? BS_PAL.ironDark(x, y, z) : BS_PAL.brassLit(x, y, z)
        ), 'brass');

        // Signature BRASS BELT TONGS hanging prominently on right hip (solid 2-vox thickness!)
        // Brass loop ring anchored firmly to right belt edge
        box(7, 30, 3, 11, 34, 6, BS_PAL.brassMid, 'brass');
        // Twin proud brass-grip handles angled neatly along outer right thigh
        rod([[9.2, 32.5, 4.6, 1.2], [10.4, 25.0, 4.8, 1.1], [10.4, 19.5, 4.5, 1.0]], BS_PAL.brassLit, 'brass');
        rod([[9.2, 32.5, 2.2, 1.2], [10.4, 25.0, 2.0, 1.1], [10.4, 19.5, 2.3, 1.0]], BS_PAL.brassMid, 'brass');
        // Forged dark-iron pivot hinge & crossed pincer jaws hanging beneath
        box(9, 28, 2, 12, 31, 5, BS_PAL.ironLit, 'iron');
        rod([[10.2, 29.0, 3.4, 1.3], [10.8, 23.0, 3.4, 1.15], [10.2, 18.0, 3.4, 1.2]], BS_PAL.ironDark, 'iron');
        // Left-hip utility iron hammer loop boss
        box(-11, 29, 0, -7, 33, 3, BS_PAL.ironMid, 'iron');
        box(-12, 24, 0, -8, 29, 3, BS_PAL.ironLit, 'iron');
      });

      // 2. Head: warm weathered face, braided dark beard with brass clasps, leather brow band & symmetric hazel eyes (4 draws)
      part('head', 'torso', [0, BS_HEAD_PIVOT_Y, 0], [-10, 46, -10], [11, 72, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        // Thick sturdy neck & broad weathered smith head centered at x = 0.5
        box(-2, 54, -2, 3, 58, 3, BS_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 5.4, 5.5, 5.0, (x, y, z) => (z >= 2.0 ? BS_PAL.skinLit(x, y, z) : BS_PAL.skinShade(x, y, z)), 'skin_living');
        // Flat planar face block so symmetric eyes sit flush with zero overhang
        box(-3, 57, 3, 4, 62, 5, BS_PAL.skinLit, 'skin_living');
        clearBox(-4, BS_EYE_Y, 6, 5, BS_EYE_Y + 1, 10);
        // Strong broad smith nose below eye row
        box(0, 58, 6, 1, 59, 6, BS_PAL.skinLit, 'skin_living');
        // Thick friendly dark eyebrows strictly at y = BS_EYE_Y + 2
        box(-3, BS_EYE_Y + 2, 5, -1, BS_EYE_Y + 2, 5, BS_PAL.beardDark, 'fur');
        box(2, BS_EYE_Y + 2, 5, 4, BS_EYE_Y + 2, 5, BS_PAL.beardDark, 'fur');

        // Thick pulled-back dark hair & rear smith ponytail/nape tail
        ellipsoid(0.5, 65.0, -0.5, 5.8, 3.6, 5.6, (x, y, z) => (
          y >= 67 ? beardLight(x, y, z) : BS_PAL.beardDark(x, y, z)
        ), 'fur');
        box(-5, 59, -6, 6, 64, -2, beardMain, 'fur');
        rod([[0.5, 61.0, -5.0, 2.2], [0.5, 56.0, -6.2, 1.8], [0.5, 52.5, -6.5, 1.4]], BS_PAL.beardDark, 'fur');
        // Stitched leather smith sweatband with tiny brass rivet
        box(-5, 63, -2, 6, 64, 5, BS_PAL.apronMid, 'fur');
        box(0, 63, 5, 1, 64, 6, BS_PAL.brassLit, 'brass');
        clearBox(-4, BS_EYE_Y, 6, 5, BS_EYE_Y + 1, 10);

        // Signature BRAIDED DARK BEARD sweeping down over chest with gleaming brass clasps!
        // Keep mustache sleek & cheek-tapered so LOD1 clearly reads as a noble smith beard (not a solid mask)
        box(-3, 57, 4, 4, 57, 5, beardLight, 'fur');
        box(-2, 56, 5, 3, 56, 6, beardMain, 'fur');
        for (const s of [-1, 1]) {
          // Flanking jaw beard cheeks tucked back behind nose line
          box(s < 0 ? -4 : 3, 56, 1, s < 0 ? -2 : 5, 59, 4, beardMain, 'fur');
        }
        // Central tapered braided plait dropping cleanly to y = 47
        rod(
          [
            [0.5, 56.0, 5.2, 2.6, 1.9, 1.8],
            [0.5, 52.0, 6.2, 2.1, 1.8, 1.8],
            [0.5, 48.0, 6.6, 1.7, 1.7, 1.6],
          ],
          (x, y, z) => (Math.sin(y * 1.3 + x * 0.9) > 0.25 ? beardLight(x, y, z) : BS_PAL.beardDark(x, y, z)),
          'fur',
        );
        // Twin gleaming BRASS BEARD-CLASP RINGS binding the lower braid
        box(-1, 51, 5, 2, 52, 7, BS_PAL.brassLit, 'brass');
        box(-1, 48, 5, 2, 49, 7, BS_PAL.brassMid, 'brass');
        clearBox(-4, BS_EYE_Y, 6, 5, BS_EYE_Y + 1, 10);

        symmetricEyes(BS_EYE_Y, BS_EYE_Z, {
          irisHex: 0xc97e38,
          pupilHex: 0x26160a,
          glintHex: 0xfff8eb,
        });
      });

      // 3-4. Muscular bare smith forearms + crisp tailored rolled cream linen sleeves (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 57, 8], 'skin_living', ({ rod, ellipsoid, superellipsoid }) => {
          // Tailored rolled linen shoulder & upper bicep sleeve (superellipsoid eliminates + cap bumps!)
          superellipsoid(px + s * 0.9, 49.0, 0.2, 3.8, 4.2, 3.8, 2.5, shirtLit, 'fabric');
          superellipsoid(px + s * 1.9, 43.2, 0.4, 3.5, 2.4, 3.6, 2.6, shirtMid, 'fabric');
          // Thick neat rolled linen cuff ring at mid-bicep
          superellipsoid(px + s * 2.2, 42.2, 0.5, 3.8, 1.5, 3.9, 2.6, shirtLit, 'fabric');
          // Internal bridge into torso ribcage
          rod([[px - s * 1.5, 49.5, 0.0, 3.2], [px + s * 1.4, 48.0, 0.2, 3.0]], shirtMid, 'fabric');
          // Broad muscular bare forearms & working smith hands
          rod(
            [
              [px + s * 2.4, 42.2, 0.6, 3.1],
              [px + s * 3.1, 34.0, 1.8, 2.85],
              [px + s * 3.5, 27.5, 2.8, 2.7],
            ],
            (x, y, z) => (z >= 1.2 ? BS_PAL.skinLit(x, y, z) : BS_PAL.skinShade(x, y, z)),
            'skin_living',
          );
          ellipsoid(px + s * 3.5, 26.8, 3.3, 2.5, 2.6, 2.5, BS_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Stout charcoal smith trousers & heavy cuffed leather boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.7],
              [lx + s * 0.3, 16.0, 0.0, 3.5],
              [lx + s * 0.4, 4.0, 0.4, 3.5],
            ],
            (x, y, z) => (y >= 13 ? BS_PAL.trouserSlate(x, y, z) : BS_PAL.bootLeather(x, y, z)),
            'fur',
          );
          // Heavy turned-down boot cuff
          ellipsoid(lx + s * 0.3, 12.2, 0.2, 4.0, 1.8, 4.0, BS_PAL.beltDark, 'fur');
          // Heavy flat-soled forge boots solidly grounded at y = 0..2
          box(lx - 3, 0, -4, lx + 3, 2, 5, BS_PAL.apronSoot, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 8, BS_PAL.bootLeather, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, BS_PAL.bootLeather, 'fur');
        });
      }
    },
  });
}

export const BLACKSMITH_ENTRY = buildNpcEntry({
  id: BLACKSMITH_ID,
  name: '城镇锻造宗师',
  nameEn: 'Town Master Blacksmith',
  lore: '晨星城镇铁匠铺的当家宗师，肩宽臂壮，身系厚重熏烟牛皮打铁围裙，卷起米白亚麻衣袖，蓄着铜环束起的浓密编须，腰间悬着沉重黄铜火钳。',
  biomeId: 'wildflower_meadow',
  polityId: 'kingdom_morningstar',
  profession: 'blacksmith',
  subBiomes: ['wildflower_meadow', 'golden_plains', 'heartland_roads', 'town_districts'],
  tier: 2,
  sizeTier: 'broad_humanoid_artisan',
  role: 'master_blacksmith',
  voxelSizeMeters: BS_VS,
  bounds: BS_BOUNDS,
  sharedMaterialKeys: BS_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'civilian', 'artisan', 'blacksmith', 'friendly', 'biped', 'kingdom_morningstar'],
  combatStats: {
    level: 5,
    maxHp: 96,
    ac: 14,
    speed: 7.5,
    abilities: { STR: 17, DEX: 11, CON: 16, INT: 12, WIS: 12, CHA: 11 },
    actions: ['forge_hammer_strike', 'shove'],
    xpReward: 240,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.25, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.09, y: -0.58, z: 0.09 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'belt_tools', parentBoneId: 'torso', position: { x: 0.24, y: 0.02, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: BS_MOTION_PROFILE,
  eyeProfile: BS_EYE_PROFILE,
  eyeSockets: BS_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2c1d15', eyelidHex: '#b37b5a' },
    mouth: { bone: 'head', lipHex: '#9c624a', backingHex: '#2e1912' },
    overlays: { eyeGlow01: 0.05, eyeGlowHex: '#d48d44' },
  },
  speciesTaxonomy: BS_SPECIES,
  variantMatrix: BLACKSMITH_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fur', secondary: 'fabric', fixed: 'brass' },
  buildVisual: buildMasterBlacksmithVisual,
});

// ============================================================================
// 2. Tavern Innkeeper (`kingdom_morningstar`, vs = 0.025m)
//    Warm-vested tavern innkeeper in crisp apron, dark collar with subtle
//    crimson vest trim, curled mustache & rolled sleeves.
//    Materials: ['fabric', 'silk', 'fur', 'brass', 'skin_living', 'eye_cornea'] (13 draws)
// ============================================================================

export const INNKEEPER_ID = 'npc_town_tavern_innkeeper';
const IK_VS = 0.025;
const IK_MATS = Object.freeze(['fabric', 'silk', 'fur', 'brass', 'skin_living', 'eye_cornea']);
const IK_HEAD_PIVOT_Y = 54;
const IK_EYE_Y = 58;
const IK_EYE_Z = 4;

const IK_PAL = Object.freeze({
  shirtLit: paint('silk', 0xebe6d8, { variance: 0.03 }),
  shirtMid: paint('silk', 0xd6cfc0, { variance: 0.04 }),
  apronLit: paint('silk', 0xe8e3d6, { variance: 0.03 }),
  apronShade: paint('silk', 0xc7bfb0, { variance: 0.04 }),
  collarDark: paint('silk', 0x262930, { variance: 0.04 }),
  vestLit: paint('silk', 0x6b2f24, { variance: 0.05 }),
  vestMid: paint('silk', 0x4f2119, { variance: 0.05 }),
  vestDeep: paint('silk', 0x331410, { variance: 0.05 }),
  crimsonTrim: paint('silk', 0xba303b, { variance: 0.04 }),
  beltBrown: paint('fur', 0x472d1c, { variance: 0.05 }),
  trouserDark: paint('fur', 0x382c26, { variance: 0.05 }),
  bootPolish: paint('fur', 0x2a1c15, { variance: 0.04 }),
  hairLit: paint('fur', 0x6e472c, { variance: 0.05 }),
  hairMid: paint('fur', 0x4f311d, { variance: 0.05 }),
  hairDark: paint('fur', 0x341f12, { variance: 0.05 }),
  brassLit: paint('metal', 0xf0c95a, { variance: 0.04 }),
  brassMid: paint('metal', 0xc2922a, { variance: 0.05 }),
  skinLit: paint('plaster', 0xebbda0, { variance: 0.03 }),
  skinRosy: paint('plaster', 0xe39e86, { variance: 0.03 }),
  skinShade: paint('plaster', 0xc99475, { variance: 0.03 }),
});

const IK_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.2125 }),
  max: Object.freeze({ x: 0.375, y: 1.675, z: 0.2125 }),
});

const IK_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.038,
  lateral: 0.022,
  counter: 0.06,
  crestLag: 0.08,
  breathHz: 0.34,
  breath: 0.011,
  curiosity: 0.24,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.38,
});

const IK_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.06,
  moodTint: Object.freeze([0.36, 0.68, 0.92]),
});

const IK_EYE_SOCKETS = makeEyeSockets({
  eyeY: IK_EYE_Y,
  eyeZ: IK_EYE_Z,
  headPivotY: IK_HEAD_PIVOT_Y,
  vs: IK_VS,
  irisHex: '#4690c7',
  eyelidHex: '#c48d6f',
});

const IK_SPECIES = Object.freeze({
  clade: 'human_town_host',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'TavernKeeper',
});

export const INNKEEPER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'innkeeper_burgundy_vest',
    look: Object.freeze({ form: 'burgundy_hearth', polity: 'kingdom_morningstar' }),
    summaryZh: '旅店酒馆掌柜：暖栗绯边马甲、洁白半身围裙、深色领口、卷翘八字胡与卷袖白衫',
  }),
  Object.freeze({
    id: 'innkeeper_olive_oakhearth',
    look: Object.freeze({ form: 'olive_oakhearth', polity: 'kingdom_morningstar' }),
    summaryZh: '橡炉酒保老板：橄榄绯边马甲、白亚麻围裙与赤褐八字胡',
  }),
]);

export function buildTavernInnkeeperVisual(ctx = {}) {
  const isOlive = ctx.look?.form === 'olive_oakhearth';
  const vestTop = isOlive ? paint('silk', 0x455c3c, { variance: 0.05 }) : IK_PAL.vestLit;
  const vestMain = isOlive ? paint('silk', 0x33452c, { variance: 0.05 }) : IK_PAL.vestMid;
  const vestLow = isOlive ? paint('silk', 0x222e1d, { variance: 0.05 }) : IK_PAL.vestDeep;
  const stacheMain = isOlive ? paint('fur', 0x7a4224, { variance: 0.05 }) : IK_PAL.hairMid;
  const stacheLit = isOlive ? paint('fur', 0x995833, { variance: 0.05 }) : IK_PAL.hairLit;

  return buildTownNpcRig({
    id: INNKEEPER_ID,
    voxelSizeMeters: IK_VS,
    ctx,
    motionProfile: IK_MOTION_PROFILE,
    materialKeys: IK_MATS,
    eyeSockets: IK_EYE_SOCKETS,
    speciesTaxonomy: IK_SPECIES,
    sculpt(part) {
      // 1. Torso: jovial barrel vest with crimson trim, dark collar cleanly below chin, crisp white apron & towel (4 draws)
      part('torso', 'root', [0, 30, 0], [-12, 14, -10], [13, 56, 12], 'silk', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Warm fitted tavern vest with cheerful fuller belly
        superellipsoid(0.5, 44.5, 0.2, 8.2, 7.6, 5.4, 2.35, (x, y, z) => {
          if (z >= 4.2 && Math.abs(x - 0.5) <= 2.4 && y >= 43) return IK_PAL.shirtLit(x, y, z);
          if (z >= 4.0 && Math.abs(x - 0.5) > 2.4 && Math.abs(x - 0.5) <= 3.6 && y >= 42) return IK_PAL.crimsonTrim(x, y, z);
          return y >= 48 || z >= 3 ? vestTop(x, y, z) : z <= -3 ? vestLow(x, y, z) : vestMain(x, y, z);
        }, 'silk');
        // Jovial rounded belly waist
        superellipsoid(0.5, 35.5, 0.5, 8.0, 5.8, 5.9, 2.25, (x, y, z) => (
          z >= 4.5 && Math.abs(x - 0.5) <= 1.2 ? IK_PAL.crimsonTrim(x, y, z) : vestMain(x, y, z)
        ), 'silk');
        superellipsoid(0.5, 29.0, 0.2, 7.6, 4.6, 5.4, 2.35, IK_PAL.trouserDark, 'fur');

        // Crisp linen shirt collar band & vest front opening kept BELOW chin (y = 49..51)
        // Inset internal stem (x=-1..2, z=-1..2) eliminates head-neck Z-fighting moire!
        box(-4, 49, -4, 5, 51, 4, IK_PAL.collarDark, 'silk');
        box(-2, 43, 4, 3, 50, 6, IK_PAL.shirtLit, 'fabric');
        box(-1, 51, -1, 2, 53, 2, IK_PAL.collarDark, 'silk');
        // Subtle crisp crimson vest lapel trim framing shirt V-opening
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.8, 50.0, 4.8, 0.9],
              [0.5 + s * 2.5, 42.0, 5.9, 0.9],
              [0.5 + s * 1.4, 34.0, 6.2, 0.85],
            ],
            IK_PAL.crimsonTrim,
            'silk',
          );
        }
        // Brass vest buttons descending neatly above belt
        for (const by of [41, 38, 35]) {
          box(-1, by, 6, 0, by, 7, IK_PAL.brassLit, 'brass');
          box(1, by, 6, 2, by, 7, IK_PAL.brassMid, 'brass');
        }
        // Crimson lower hem trim peeking right at waist edge
        box(-8, 33, -5, 9, 34, 6, IK_PAL.crimsonTrim, 'silk');

        // Wide brown leather belt + brass tavern buckle + knotted cloth towel at right hip
        box(-8, 30, -5, 9, 32, 7, IK_PAL.beltBrown, 'fur');
        box(-1, 30, 6, 2, 32, 8, IK_PAL.brassLit, 'brass');
        // Crisp hanging white serving towel tucked over right hip belt
        rod([[7.6, 31.5, 3.8, 1.5, 1.3, 1.4], [8.8, 25.5, 4.0, 1.5, 1.4, 1.5], [9.0, 20.5, 3.8, 1.3, 1.2, 1.3]], IK_PAL.apronLit, 'fabric');

        // Crisp bright off-white TIED TAVERN APRON wrapping waist to below knees (y = 14..31)
        for (let y = 14; y <= 31; y += 1) {
          const t = (31 - y) / 17;
          const hw = 7.4 + 1.4 * t;
          const zF = Math.round(5.8 + 0.8 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const pleat = Math.sin((x - 0.5) * 0.9) > 0.35;
            const hem = y === 14 || y === 15;
            const col = hem ? IK_PAL.apronShade : pleat ? IK_PAL.apronLit : IK_PAL.apronShade;
            box(x, y, zF - 1, x, y, zF, col, 'fabric');
          }
          // Side wrap wings
          for (const s of [-1, 1]) {
            const fx = s < 0 ? Math.round(0.5 - hw) : Math.round(0.5 + hw);
            box(fx - (s < 0 ? 0 : 1), y, -2, fx + (s < 0 ? 1 : 0), y, 4, IK_PAL.apronShade, 'fabric');
          }
        }
        // Crisp apron waistband sash and playful rear tie bow
        box(-8, 29, -6, 9, 31, -4, IK_PAL.apronLit, 'fabric');
        rod([[0.5, 29.5, -5.8, 2.2, 1.6, 1.4], [-2.5, 25.0, -7.0, 1.5, 1.5, 1.2]], IK_PAL.apronLit, 'fabric');
        rod([[0.5, 29.5, -5.8, 2.2, 1.6, 1.4], [3.5, 25.0, -7.0, 1.5, 1.5, 1.2]], IK_PAL.apronLit, 'fabric');
      });

      // 2. Head: jovial rosy face, clean chin, curled handlebar mustache & symmetric bright eyes (3 draws)
      part('head', 'torso', [0, IK_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 70, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        // Explicit clean neck skin gap above dark collar so LOD1 keeps crisp chin separation!
        box(-2, 52, -2, 3, 55, 3, IK_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 59.5, 0.2, 5.2, 5.2, 4.9, (x, y, z) => (
          z >= 2.2 && y <= 58 && Math.abs(x - 0.5) >= 2.5 && Math.abs(x - 0.5) <= 4.3
            ? IK_PAL.skinRosy(x, y, z)
            : z >= 2.0 ? IK_PAL.skinLit(x, y, z) : IK_PAL.skinShade(x, y, z)
        ), 'skin_living');
        // Flat planar face block so eyes & brows sit cleanly without overhang
        box(-3, 55, 3, 4, 60, 5, IK_PAL.skinLit, 'skin_living');
        clearBox(-4, IK_EYE_Y, 6, 5, IK_EYE_Y + 1, 10);
        // Friendly round nose & warm smile line strictly below mustache
        box(0, 56, 6, 1, 57, 6, IK_PAL.skinRosy, 'skin_living');
        box(-1, 55, 5, 2, 55, 5, 0xa86650, 'skin_living');
        // Cheerful raised brows strictly at y = IK_EYE_Y + 2
        box(-3, IK_EYE_Y + 2, 5, -1, IK_EYE_Y + 2, 5, stacheMain, 'fur');
        box(2, IK_EYE_Y + 2, 5, 4, IK_EYE_Y + 2, 5, stacheMain, 'fur');

        // Unmistakable CURLED HANDLEBAR MUSTACHE (raised cleanly above chin, zero chin beard!)
        box(-2, 57, 5, 3, 57, 6, stacheLit, 'fur');
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 1.4, 57.0, 5.7, 0.9],
              [0.5 + s * 3.9, 56.6, 5.1, 0.9],
              [0.5 + s * 5.0, 57.8, 4.6, 0.85],
            ],
            stacheLit,
            'fur',
          );
          // Neat sideburns framing ears cleanly
          box(s < 0 ? -5 : 5, 57, -1, s < 0 ? -4 : 6, 61, 1, stacheMain, 'fur');
        }
        // Brushed-back friendly chestnut hair
        ellipsoid(0.5, 62.8, -0.5, 5.6, 3.6, 5.4, (x, y, z) => (
          y >= 65 ? stacheLit(x, y, z) : stacheMain(x, y, z)
        ), 'fur');
        box(-5, 57, -5, 6, 62, -2, IK_PAL.hairDark, 'fur');
        clearBox(-4, IK_EYE_Y, 6, 5, IK_EYE_Y + 1, 10);

        symmetricEyes(IK_EYE_Y, IK_EYE_Z, {
          irisHex: 0x4690c7,
          pupilHex: 0x16283d,
          glintHex: 0xf7fcff,
        });
      });

      // 3-4. Crisp tailored rolled white linen sleeves + bare welcoming forearms (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -17 : 6;
        const hiX = s < 0 ? -5 : 18;
        part(`arm_${side}`, 'torso', [px, 48, 0], [loX, 24, -6], [hiX, 55, 8], 'skin_living', ({ rod, ellipsoid, superellipsoid }) => {
          // Tailored rolled crisp white linen shirt sleeve (smooth superellipsoid!)
          superellipsoid(px + s * 0.8, 47.6, 0.2, 3.6, 3.8, 3.7, 2.5, IK_PAL.shirtLit, 'fabric');
          superellipsoid(px + s * 1.8, 42.2, 0.4, 3.3, 2.2, 3.4, 2.6, IK_PAL.shirtMid, 'fabric');
          superellipsoid(px + s * 2.0, 41.2, 0.5, 3.6, 1.4, 3.6, 2.6, IK_PAL.shirtLit, 'fabric');
          rod([[px - s * 1.4, 47.5, 0.0, 3.0], [px + s * 1.2, 46.2, 0.2, 2.9]], IK_PAL.shirtMid, 'fabric');
          // Welcoming forearms & open hands
          rod(
            [
              [px + s * 2.2, 40.8, 0.6, 2.8],
              [px + s * 3.0, 33.2, 1.8, 2.6],
              [px + s * 3.4, 27.2, 2.8, 2.5],
            ],
            (x, y, z) => (z >= 1.0 ? IK_PAL.skinLit(x, y, z) : IK_PAL.skinShade(x, y, z)),
            'skin_living',
          );
          ellipsoid(px + s * 3.4, 26.5, 3.3, 2.3, 2.4, 2.3, IK_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Dark walnut trousers & polished tavern leather boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 25, 0], [loX, 0, -6], [hiX, 30, 10], 'fur', ({ rod, box }) => {
          rod(
            [
              [lx, 27.0, 0.0, 3.4],
              [lx + s * 0.2, 15.0, 0.0, 3.1],
              [lx + s * 0.3, 4.0, 0.4, 3.2],
            ],
            (x, y, z) => (y >= 11 ? IK_PAL.trouserDark(x, y, z) : IK_PAL.bootPolish(x, y, z)),
            'fur',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 5, IK_PAL.bootPolish, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 8, IK_PAL.beltBrown, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, IK_PAL.bootPolish, 'fur');
        });
      }
    },
  });
}

export const INNKEEPER_ENTRY = buildNpcEntry({
  id: INNKEEPER_ID,
  name: '城镇酒馆掌柜',
  nameEn: 'Town Tavern Innkeeper',
  lore: '晨星城镇酒馆的厚道掌柜，身穿深色绯边马甲与挺括米白半身围裙，白衬衫衣袖利落挽起，深色领口衬出微醺圆润笑颜与一对神气卷翘八字胡。',
  biomeId: 'wildflower_meadow',
  polityId: 'kingdom_morningstar',
  profession: 'innkeeper',
  subBiomes: ['wildflower_meadow', 'golden_plains', 'heartland_roads', 'town_districts'],
  tier: 1,
  sizeTier: 'stout_humanoid_civilian',
  role: 'tavern_innkeeper',
  voxelSizeMeters: IK_VS,
  bounds: IK_BOUNDS,
  sharedMaterialKeys: IK_MATS,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'npc', 'civilian', 'innkeeper', 'tavern', 'friendly', 'biped', 'kingdom_morningstar'],
  combatStats: {
    level: 2,
    maxHp: 46,
    ac: 11,
    speed: 7.5,
    abilities: { STR: 12, DEX: 10, CON: 13, INT: 11, WIS: 14, CHA: 15 },
    actions: ['shove', 'greet'],
    xpReward: 95,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.24, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.085, y: -0.54, z: 0.085 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: IK_MOTION_PROFILE,
  eyeProfile: IK_EYE_PROFILE,
  eyeSockets: IK_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#332014', eyelidHex: '#c48d6f' },
    mouth: { bone: 'head', lipHex: '#a86650', backingHex: '#301a12' },
    overlays: { eyeGlow01: 0.04, eyeGlowHex: '#4690c7' },
  },
  speciesTaxonomy: IK_SPECIES,
  variantMatrix: INNKEEPER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'silk', secondary: 'fabric', fixed: 'brass' },
  buildVisual: buildTavernInnkeeperVisual,
});

// ============================================================================
// 3. Silver Spire Archmage (`silver_spire_academy`, vs = 0.026m)
//    Elder scholar/archmage in deep-indigo star-trimmed robes, long silver
//    beard, gilded astrolabe stole & glowing cerulean `emissive_rune` chest pendant.
//    Materials: ['silk', 'brass', 'emissive_rune', 'fur', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const ARCHMAGE_ID = 'npc_town_silver_spire_archmage';
const AM_VS = 0.026;
const AM_MATS = Object.freeze(['silk', 'brass', 'emissive_rune', 'fur', 'skin_living', 'eye_cornea']);
const AM_HEAD_PIVOT_Y = 58;
const AM_EYE_Y = 62;
const AM_EYE_Z = 4;

const AM_PAL = Object.freeze({
  indigoLit: paint('silk', 0x2b3e7c, { variance: 0.04 }),
  indigoMid: paint('silk', 0x1b2757, { variance: 0.05 }),
  indigoDeep: paint('silk', 0x10183a, { variance: 0.05 }),
  starGold: 0xf4d478,
  starSilver: 0xd4e2f7,
  goldLit: paint('metal', 0xf2cb5c, { variance: 0.04 }),
  goldMid: paint('metal', 0xc4942d, { variance: 0.05 }),
  goldDeep: paint('metal', 0x8a6118, { variance: 0.05 }),
  silverLit: paint('fur', 0xe6ebf2, { variance: 0.04 }),
  silverMid: paint('fur', 0xbcc6d4, { variance: 0.05 }),
  silverDeep: paint('fur', 0x8490a3, { variance: 0.05 }),
  skinLit: paint('plaster', 0xe6c3ac, { variance: 0.03 }),
  skinShade: paint('plaster', 0xc29b84, { variance: 0.03 }),
  runeCore: 0xe6ffff,
  runeMid: 0x4cc4ff,
  runeEdge: 0x1a6ed4,
});

const AM_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.442, y: 0, z: -0.221 }),
  max: Object.freeze({ x: 0.442, y: 2.054, z: 0.221 }),
});

const AM_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.8,
  sway: 0.03,
  lateral: 0.015,
  counter: 0.05,
  crestLag: 0.14,
  breathHz: 0.28,
  breath: 0.009,
  curiosity: 0.26,
  windup: 0.4,
  strike: 0.2,
  recovery: 0.42,
});

const AM_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.35,
  moodTint: Object.freeze([0.36, 0.78, 1.0]),
});

const AM_EYE_SOCKETS = makeEyeSockets({
  eyeY: AM_EYE_Y,
  eyeZ: AM_EYE_Z,
  headPivotY: AM_HEAD_PIVOT_Y,
  vs: AM_VS,
  irisHex: '#4cb8ff',
  eyelidHex: '#b8927c',
});

const AM_SPECIES = Object.freeze({
  clade: 'human_arcane_scholar',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'AcademyArchmage',
});

export const ARCHMAGE_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'archmage_silver_spire_indigo',
    look: Object.freeze({ form: 'silver_spire_indigo', polity: 'silver_spire_academy' }),
    summaryZh: '银尖塔大奥术师：深靛星纹长袍、银白长须、鎏金星盘披带与苍青符文胸坠',
  }),
  Object.freeze({
    id: 'archmage_astral_twilight',
    look: Object.freeze({ form: 'astral_twilight', polity: 'silver_spire_academy' }),
    summaryZh: '星辉暮紫大法师：暮紫星辰长袍、鎏金新月星冠与冰蓝魔导胸坠',
  }),
]);

export function buildSilverSpireArchmageVisual(ctx = {}) {
  const isTwilight = ctx.look?.form === 'astral_twilight';
  const robeLit = isTwilight ? paint('silk', 0x453278, { variance: 0.04 }) : AM_PAL.indigoLit;
  const robeMain = isTwilight ? paint('silk', 0x2f2057, { variance: 0.05 }) : AM_PAL.indigoMid;
  const robeDeep = isTwilight ? paint('silk', 0x1c1238, { variance: 0.05 }) : AM_PAL.indigoDeep;

  return buildTownNpcRig({
    id: ARCHMAGE_ID,
    voxelSizeMeters: AM_VS,
    ctx,
    motionProfile: AM_MOTION_PROFILE,
    materialKeys: AM_MATS,
    eyeSockets: AM_EYE_SOCKETS,
    speciesTaxonomy: AM_SPECIES,
    sculpt(part) {
      // 1. Torso: deep-indigo star-trimmed robes, gilded astrolabe stole & glowing cerulean pendant (3 draws)
      part('torso', 'root', [0, 32, 0], [-14, 14, -12], [15, 60, 12], 'silk', ({ box, ellipsoid, superellipsoid, rod }) => {
        const starField = (x, y, z) => {
          if (y % 6 === 0 && (Math.round(x) + y * 2) % 7 === 0) return AM_PAL.starGold;
          if (y % 9 === 3 && Math.abs(Math.round(x) - 1) % 6 === 2 && z < -2) return AM_PAL.starSilver;
          return z >= 3 ? robeLit(x, y, z) : z <= -3 ? robeDeep(x, y, z) : robeMain(x, y, z);
        };
        // Flowing stately elder scholar chest & waist robes
        superellipsoid(0.5, 48.0, 0.2, 8.2, 8.2, 5.4, 2.3, starField, 'silk');
        superellipsoid(0.5, 37.5, 0.0, 7.0, 5.8, 5.0, 2.25, starField, 'silk');
        // Flaring lower star-trimmed robe skirt down to y = 14
        for (let y = 14; y <= 33; y += 1) {
          const t = (33 - y) / 19;
          const hw = 7.2 + 2.8 * t;
          const zF = Math.round(5.0 + 1.4 * t);
          const zB = Math.round(-5.0 - 1.8 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const border = y === 14 || y === 15;
            const star = y % 5 === 1 && (Math.abs(Math.round(x)) % 5 === 2);
            const col = border ? AM_PAL.goldLit : star ? AM_PAL.starGold : (x % 2 === 0 && y < 22 ? robeLit : robeMain);
            const mat = border ? 'brass' : 'silk';
            box(x, y, zF - 1, x, y, zF, col, mat);
            box(x, y, zB, x, y, zB + 1, border ? AM_PAL.goldMid : robeDeep, mat);
          }
          for (const s of [-1, 1]) {
            const fx = s < 0 ? Math.round(0.5 - hw) : Math.round(0.5 + hw);
            box(fx - (s < 0 ? 0 : 1), y, zB + 1, fx + (s < 0 ? 1 : 0), y, zF - 1, y <= 15 ? AM_PAL.goldMid : robeDeep, y <= 15 ? 'brass' : 'silk');
          }
        }
        // High regal dark-indigo mandarin collar behind beard (inset stem eliminates nape Z-fighting!)
        box(-4, 53, -3, 5, 56, 3, robeLit, 'silk');
        box(-1, 53, -1, 2, 57, 2, robeMain, 'silk');

        // Ornate GILDED ASTROLABE STOLE draping across both shoulders down front and back!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.2, 55.5, 3.6, 1.8, 1.8, 1.5],
              [0.5 + s * 5.2, 48.0, 5.4, 1.8, 1.8, 1.3],
              [0.5 + s * 4.2, 35.0, 6.0, 1.6, 1.6, 1.2],
              [0.5 + s * 4.4, 21.0, 6.5, 1.6, 1.6, 1.2],
            ],
            (_x, y) => (y % 4 === 0 ? AM_PAL.goldDeep : AM_PAL.goldLit),
            'brass',
          );
          // Rear stole drape joining over shoulders
          rod(
            [
              [0.5 + s * 4.2, 55.5, 3.2, 1.8],
              [0.5 + s * 5.4, 55.0, -1.8, 1.8],
              [0.5 + s * 4.2, 40.0, -5.8, 1.6],
              [0.5 + s * 4.0, 22.0, -6.8, 1.6],
            ],
            AM_PAL.goldMid,
            'brass',
          );
        }
        // Gilded astrolabe shoulder ring arc & sculpted zodiac waist belt
        ellipsoid(0.5, 54.0, -1.2, 6.6, 1.6, 5.2, AM_PAL.goldMid, 'brass');
        box(-8, 32, -6, 9, 34, 7, (x, y, z) => (
          Math.abs(x - 0.5) <= 2.2 && z >= 6 ? AM_PAL.goldLit(x, y, z) : AM_PAL.goldMid(x, y, z)
        ), 'brass');

        // Glowing CERULEAN `emissive_rune` CHEST PENDANT framed cleanly in gilded astrolabe bezel!
        // Placed at y = 41..47 so the long silver beard ends above it with ZERO occlusion!
        box(-2, 40, 5, 3, 47, 7, AM_PAL.goldLit, 'brass');
        ellipsoid(0.5, 43.5, 6.4, 3.2, 3.2, 1.1, AM_PAL.goldMid, 'brass');
        box(-1, 41, 6, 2, 46, 8, (x, y, z) => {
          const d = Math.hypot(x - 0.5, y - 43.5);
          if (d <= 0.9 && z >= 7) return AM_PAL.runeCore;
          if (d <= 1.8) return AM_PAL.runeMid;
          return AM_PAL.runeEdge;
        }, 'emissive_rune');
        // Hanging gold chain links connecting pendant bezel upward toward collar beneath beard
        rod([[-1.2, 46.8, 6.0, 0.9], [-2.8, 52.5, 5.2, 0.9]], AM_PAL.goldLit, 'brass');
        rod([[2.2, 46.8, 6.0, 0.9], [3.8, 52.5, 5.2, 0.9]], AM_PAL.goldLit, 'brass');
      });

      // 2. Head: elder scholar face, long cascading silver beard, swept indigo hat & gilded crescent band (5 draws)
      part('head', 'torso', [0, AM_HEAD_PIVOT_Y, 0], [-12, 46, -12], [13, 80, 12], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 56, -2, 3, 60, 3, AM_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 63.0, 0.2, 5.0, 5.4, 4.8, (x, y, z) => (z >= 2.2 ? AM_PAL.skinLit(x, y, z) : AM_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 59, 3, 4, 64, 5, AM_PAL.skinLit, 'skin_living');
        clearBox(-4, AM_EYE_Y, 6, 5, AM_EYE_Y + 1, 10);
        // Dignified elder nose
        box(0, 60, 6, 1, 61, 6, AM_PAL.skinLit, 'skin_living');
        // Lush sweeping silver brows strictly at y = AM_EYE_Y + 2
        box(-3, AM_EYE_Y + 2, 5, -1, AM_EYE_Y + 2, 5, AM_PAL.silverLit, 'fur');
        box(2, AM_EYE_Y + 2, 5, 4, AM_EYE_Y + 2, 5, AM_PAL.silverLit, 'fur');

        // Flowing LONG SILVER BEARD tapering cleanly down to y = 48 (stopping strictly above chest pendant!)
        box(-4, 58, 4, 5, 59, 6, AM_PAL.silverLit, 'fur');
        rod(
          [
            [0.5, 58.2, 5.2, 3.6, 2.0, 2.2],
            [0.5, 54.0, 6.2, 3.0, 2.0, 2.0],
            [0.5, 49.5, 6.4, 1.9, 1.8, 1.8],
          ],
          (x, y, z) => (Math.sin((x - 0.5) * 1.1) > 0.25 ? AM_PAL.silverLit(x, y, z) : y <= 51 ? AM_PAL.silverDeep(x, y, z) : AM_PAL.silverMid(x, y, z)),
          'fur',
        );
        // Cascading silver rear scholar hair framing neck
        box(-5, 56, -5, 6, 65, -2, AM_PAL.silverMid, 'fur');
        for (const s of [-1, 1]) {
          box(s < 0 ? -5 : 4, 58, -2, s < 0 ? -3 : 6, 63, 2, AM_PAL.silverLit, 'fur');
        }

        // Tall regal swept DEEP-INDIGO ARCHMAGE HAT with golden star band!
        ellipsoid(0.5, 66.2, -0.4, 6.4, 2.6, 6.4, robeLit, 'silk');
        // Gently bent pointed celestial crown sweeping backward cleanly
        rod(
          [
            [0.5, 66.5, -0.4, 5.6, 2.8, 5.6],
            [0.5, 71.0, -1.8, 4.0, 2.8, 4.0],
            [0.5, 75.0, -4.2, 2.6, 2.2, 2.6],
            [0.5, 77.6, -7.2, 1.3, 1.3, 1.3],
          ],
          (x, y, z) => (hash3(x, y, z, 67) > 0.9 ? AM_PAL.starGold : y >= 72 ? robeLit(x, y, z) : robeMain(x, y, z)),
          'silk',
        );
        // Gilded crescent hat-band & radiant front brow crest strictly above eye row!
        ellipsoid(0.5, 65.5, 0.0, 6.8, 1.1, 6.6, AM_PAL.goldLit, 'brass');
        box(-1, 66, 5, 2, 68, 7, AM_PAL.goldLit, 'brass');
        // Guarantee eyes never occluded by hat brim or silver beard
        clearBox(-4, AM_EYE_Y, 6, 5, AM_EYE_Y + 1, 11);

        symmetricEyes(AM_EYE_Y, AM_EYE_Z, {
          irisHex: 0x4cb8ff,
          pupilHex: 0x0f254a,
          glintHex: 0xf5ffff,
        });
      });

      // 3-4. Wide star-trimmed indigo bell sleeves + elder hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 51, 0], [loX, 24, -6], [hiX, 57, 8], 'silk', ({ rod, ellipsoid }) => {
          rod(
            [
              [px - s * 1.6, 50.5, 0.0, 3.3],
              [px + s * 2.2, 42.5, 0.5, 3.6],
              [px + s * 3.4, 32.5, 1.6, 4.2],
            ],
            (x, y, z) => (y <= 32 ? AM_PAL.starGold : z >= 1.2 ? robeLit(x, y, z) : robeMain(x, y, z)),
            'silk',
          );
          ellipsoid(px + s * 3.6, 28.0, 2.8, 2.3, 2.6, 2.3, AM_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Deep-indigo flowing lower robe columns grounded on embroidered slippers y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'silk', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 4.0],
              [lx + s * 0.3, 15.0, 0.0, 4.1],
              [lx + s * 0.4, 4.0, 0.4, 4.1],
            ],
            (x, y, z) => (y <= 5 ? AM_PAL.starGold : z >= 1.5 ? robeLit(x, y, z) : robeDeep(x, y, z)),
            'silk',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 5, robeDeep, 'silk');
          box(lx - 2, 0, 5, lx + 2, 2, 8, robeLit, 'silk');
          box(lx - 2, 3, -3, lx + 2, 4, 4, AM_PAL.starGold, 'silk');
        });
      }
    },
  });
}

export const ARCHMAGE_ENTRY = buildNpcEntry({
  id: ARCHMAGE_ID,
  name: '银尖塔大奥术师',
  nameEn: 'Silver Spire Archmage',
  lore: '银尖塔奥术学院的资深学者法师，身着深靛星纹垂袖长袍，银白长须垂于胸前，肩搭鎏金星盘披带，胸口嵌有散发苍青辉光的符文魔导垂坠。',
  biomeId: 'alpine_snowpeak',
  polityId: 'silver_spire_academy',
  profession: 'archmage',
  subBiomes: ['alpine_snowpeak', 'whispering_forest', 'town_districts', 'arcane_academy'],
  tier: 3,
  sizeTier: 'tall_humanoid_scholar',
  role: 'academy_archmage',
  voxelSizeMeters: AM_VS,
  bounds: AM_BOUNDS,
  sharedMaterialKeys: AM_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'civilian', 'scholar', 'archmage', 'friendly', 'biped', 'silver_spire_academy'],
  combatStats: {
    level: 9,
    maxHp: 88,
    ac: 14,
    speed: 8.0,
    abilities: { STR: 9, DEX: 12, CON: 12, INT: 19, WIS: 16, CHA: 15 },
    actions: ['arcane_bolt', 'astral_ward'],
    xpReward: 540,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.25, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'chest_pendant', parentBoneId: 'torso', position: { x: 0.01, y: 0.30, z: 0.18 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.095, y: -0.60, z: 0.075 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: AM_MOTION_PROFILE,
  eyeProfile: AM_EYE_PROFILE,
  eyeSockets: AM_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#637082', eyelidHex: '#b8927c' },
    mouth: { bone: 'head', lipHex: '#9c7364', backingHex: '#2e1d18' },
    overlays: { eyeGlow01: 0.28, eyeGlowHex: '#4cb8ff' },
  },
  speciesTaxonomy: AM_SPECIES,
  variantMatrix: ARCHMAGE_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'silk', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildSilverSpireArchmageVisual,
});
