/**
 * @file src/content/packs/fauna/frontier_travelers_and_scouts_npcs/travelersB.js
 * Three articulated regional frontier specialists (vs = 0.024m..0.025m):
 *   4. `npc_frt_deepwell_lantern_delver` (`commonwealth_copperanvil`, `underdark_mycelium_cavern`, vs = 0.024m)
 *   5. `npc_frt_cinder_ashwatcher_ranger` (`cinder_abyss_cult`, `cinder_charred_thicket`, vs = 0.025m)
 *   6. `npc_frt_sunspire_caravan_quartermaster` (`sunspire_sultanate`, `amber_canyon_badlands`, vs = 0.025m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildFrontierEntry,
  buildFrontierNpcRig,
  hash3,
  makeEyeSockets,
} from './frontierRigKit.js';

// ============================================================================
// 4. Deepwell Lantern Delver (`commonwealth_copperanvil`, vs = 0.024m)
//    Stocky subterranean scout in riveted bronze-plated hard-cap topped with a
//    glowing amber headlamp crystal (`emissive_rune`), heavy canvas mineral-
//    sample pack, soot-dusted leather overalls, bright emerald eyes.
//    Materials: ['brass', 'emissive_rune', 'fabric', 'fur', 'iron', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const LANTERN_DELVER_ID = 'npc_frt_deepwell_lantern_delver';
const LD_VS = 0.024;
const LD_MATS = Object.freeze(['brass', 'emissive_rune', 'fabric', 'fur', 'iron', 'skin_living', 'eye_cornea']);
const LD_HEAD_PIVOT_Y = 44;
const LD_EYE_Y = 48;
const LD_EYE_Z = 4;

const LD_PAL = Object.freeze({
  bronzeLit: paint('metal', 0xe0a458, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb07532, { variance: 0.05 }),
  bronzeDeep: paint('metal', 0x704519, { variance: 0.05 }),
  rivetGold: paint('metal', 0xf5d46e, { variance: 0.03 }),
  sootLit: paint('fur', 0x5c4232, { variance: 0.05 }),
  sootMid: paint('fur', 0x3b2a20, { variance: 0.05 }),
  sootDark: paint('fur', 0x241913, { variance: 0.04 }),
  canvasLit: paint('silk', 0xc9b48a, { variance: 0.04 }),
  canvasMid: paint('silk', 0x9c865e, { variance: 0.05 }),
  canvasDeep: paint('silk', 0x6b593c, { variance: 0.05 }),
  shirtOchre: paint('silk', 0xc47e36, { variance: 0.04 }),
  shirtShade: paint('silk', 0x8a541f, { variance: 0.05 }),
  ironLit: paint('metal', 0xa6b3c0, { variance: 0.04 }),
  ironMid: paint('metal', 0x687482, { variance: 0.05 }),
  ironDark: paint('metal', 0x343c45, { variance: 0.05 }),
  lampCore: 0xfff8cf,
  lampMid: 0xffb324,
  lampEdge: 0xd9610b,
  bootDark: paint('fur', 0x26201e, { variance: 0.05 }),
  skinLit: paint('plaster', 0xdfb092, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb58669, { variance: 0.04 }),
  browSoot: paint('plaster', 0x5e4132, { variance: 0.04 }),
});

const LD_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.408, y: 0, z: -0.288 }),
  max: Object.freeze({ x: 0.408, y: 1.44, z: 0.288 }),
});

const LD_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.86,
  sway: 0.042,
  lateral: 0.025,
  counter: 0.04,
  crestLag: 0.07,
  breathHz: 0.29,
  breath: 0.011,
  curiosity: 0.30,
  windup: 0.42,
  strike: 0.18,
  recovery: 0.44,
});

const LD_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.26,
  moodTint: Object.freeze([0.12, 0.85, 0.42]),
});

const LD_EYE_SOCKETS = makeEyeSockets({
  eyeY: LD_EYE_Y,
  eyeZ: LD_EYE_Z,
  headPivotY: LD_HEAD_PIVOT_Y,
  vs: LD_VS,
  irisHex: '#1ed96a',
  eyelidHex: '#ad7f62',
  nocturnal: true,
});

const LD_SPECIES = Object.freeze({
  clade: 'dwarf_deepwell_delver',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'ExpeditionScout',
});

export const LANTERN_DELVER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'delver_bronze_amber',
    look: Object.freeze({ form: 'bronze_amber', polity: 'commonwealth_copperanvil' }),
    summaryZh: '深井提灯勘探员：铆钉青铜矿工盔配琥珀发光晶灯、煤灰厚革工装背带裤、帆布矿石采样背囊与翡翠双眸',
  }),
  Object.freeze({
    id: 'delver_copper_teal',
    look: Object.freeze({ form: 'copper_teal', polity: 'commonwealth_copperanvil' }),
    summaryZh: '幽窟青铜勘脉人：氧化古铜矿盔配青荧洞菌晶灯、炭黑皮质背带裤与橄榄色帆布矿囊',
  }),
]);

export function buildDeepwellLanternDelverVisual(ctx = {}) {
  const isTeal = ctx.look?.form === 'copper_teal';
  const helmLit = isTeal ? paint('metal', 0x7cb0a0, { variance: 0.04 }) : LD_PAL.bronzeLit;
  const helmMid = isTeal ? paint('metal', 0x4d7a6c, { variance: 0.05 }) : LD_PAL.bronzeMid;
  const helmDeep = isTeal ? paint('metal', 0x2e4d43, { variance: 0.05 }) : LD_PAL.bronzeDeep;
  const lampCore = isTeal ? 0xd9fff8 : LD_PAL.lampCore;
  const lampMid = isTeal ? 0x24f0c4 : LD_PAL.lampMid;
  const lampEdge = isTeal ? 0x0b8072 : LD_PAL.lampEdge;
  const packLit = isTeal ? paint('silk', 0x869168, { variance: 0.04 }) : LD_PAL.canvasLit;
  const packMid = isTeal ? paint('silk', 0x5c6645, { variance: 0.05 }) : LD_PAL.canvasMid;
  const shirtCol = isTeal ? paint('silk', 0x996e40, { variance: 0.04 }) : LD_PAL.shirtOchre;

  return buildFrontierNpcRig({
    id: LANTERN_DELVER_ID,
    voxelSizeMeters: LD_VS,
    ctx,
    motionProfile: LD_MOTION_PROFILE,
    materialKeys: LD_MATS,
    eyeSockets: LD_EYE_SOCKETS,
    speciesTaxonomy: LD_SPECIES,
    sculpt(part) {
      // 1. Torso: stocky barrel chest, soot-dusted leather overalls over ochre work-shirt, canvas mineral-sample pack (4 draws)
      part('torso', 'root', [0, 22, 0], [-14, 12, -16], [15, 46, 12], 'fur', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Ochre heavy work-shirt visible across upper shoulders & chest sides
        superellipsoid(0.5, 34.5, 0.2, 10.4, 8.0, 6.2, 2.4, (x, y, z) => (
          z >= 2 ? shirtCol(x, y, z) : LD_PAL.shirtShade(x, y, z)
        ), 'fabric');
        // Inset internal torso neck stem (x in [-1,2], z in [-1,2])
        box(-1, 39, -1, 2, 43, 2, LD_PAL.shirtShade, 'fabric');

        // Soot-dusted LEATHER OVERALLS bib, lower trunk & broad utility waist skirt (y = 14..34)
        superellipsoid(0.5, 24.5, 0.0, 9.6, 5.6, 6.0, 2.38, (x, y, z) => (
          hash3(x, y, z, 19) > 0.6 ? LD_PAL.sootDark(x, y, z) : LD_PAL.sootMid(x, y, z)
        ), 'fur');
        // Thick leather overalls front chest bib with stitched tool pocket
        box(-5, 25, 5, 6, 36, 6, (x, y) => (
          y <= 28 && Math.abs(x - 0.5) <= 2.5 ? LD_PAL.sootDark(x, y, 6) : LD_PAL.sootLit(x, y, 6)
        ), 'fur');
        // Solid heavy overall shoulder suspender straps + gleaming brass buckles
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.5, 35.5, 5.8, 1.5],
              [0.5 + s * 5.2, 41.2, 1.8, 1.5],
              [0.5 + s * 5.0, 40.5, -4.5, 1.5],
            ],
            LD_PAL.sootMid,
            'fur',
          );
          box(s < 0 ? -5 : 4, 35, 6, s < 0 ? -4 : 5, 37, 7, LD_PAL.rivetGold, 'brass');
        }
        // Heavy utility belt + brass lantern-clip ring & iron piton pouches (maxZ = 7 aligned)
        box(-10, 21, -6, 11, 24, 7, LD_PAL.sootDark, 'fur');
        box(-2, 21, 6, 3, 24, 7, helmLit, 'brass');
        // Front hip leather pouch with brass rivet clasp
        box(5, 16, 4, 9, 21, 7, LD_PAL.sootMid, 'fur');
        box(6, 19, 6, 8, 20, 7, LD_PAL.rivetGold, 'brass');

        // Overall hem shorts skirt down to y = 14
        for (let y = 14; y <= 21; y += 1) {
          box(-9, y, -6, 10, y, 6, y === 14 ? LD_PAL.sootDark : LD_PAL.sootMid, 'fur');
        }

        // Signature HEAVY CANVAS MINERAL-SAMPLE PACK strapped to back (minZ = -14 even aligned!)
        superellipsoid(0.5, 31.5, -9.6, 8.2, 8.6, 4.4, 2.42, (x, y, z) => (
          y >= 37 || Math.abs(x - 0.5) >= 6.8 ? packLit(x, y, z) : z <= -12 ? LD_PAL.canvasDeep(x, y, z) : packMid(x, y, z)
        ), 'fabric');
        // Canvas top flap overhang & brass buckle straps
        box(-7, 36, -14, 8, 39, -9, packLit, 'fabric');
        for (const s of [-1, 1]) {
          box(s < 0 ? -5 : 4, 26, -14, s < 0 ? -4 : 5, 37, -13, LD_PAL.sootDark, 'fur');
          box(s < 0 ? -5 : 4, 30, -14, s < 0 ? -4 : 5, 32, -13, LD_PAL.rivetGold, 'brass');
        }
        // Solid anchor bridge joining pack flush into torso back
        box(-6, 25, -8, 7, 37, -4, LD_PAL.sootDark, 'fur');
        // Ore & mineral samples peeking boldly out top rim of open sample pouch (brass pyrite + iron galena!)
        box(-5, 39, -12, -2, 43, -9, LD_PAL.rivetGold, 'brass');
        box(2, 39, -12, 5, 42, -9, LD_PAL.ironLit, 'iron');
        box(-1, 39, -11, 2, 41, -9, helmMid, 'brass');
        // Forged iron miner's rock-hammer & pick hooked securely to RIGHT flank of sample pack!
        rod([[9.0, 24.0, -9.2, 1.3], [9.4, 39.0, -9.6, 1.3]], LD_PAL.sootMid, 'fur');
        box(8, 38, -13, 11, 41, -6, LD_PAL.ironLit, 'iron');
        box(9, 28, -11, 10, 30, -8, LD_PAL.ironMid, 'iron');
        // Solid iron tie brackets on pack left side holding piton spikes
        box(-10, 27, -11, -8, 34, -8, LD_PAL.ironMid, 'iron');
        box(-10, 33, -10, -9, 38, -9, LD_PAL.ironLit, 'iron');
      });

      // 2. Head: stocky weathered face, riveted bronze-plated hard-cap + glowing amber headlamp crystal, emerald eyes (4 draws)
      part('head', 'torso', [0, LD_HEAD_PIVOT_Y, 0], [-10, 40, -10], [11, 64, 12], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 42, -2, 3, 46, 3, LD_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 49.5, 0.2, 5.4, 5.4, 5.1, (x, y, z) => (z >= 2.2 ? LD_PAL.skinLit(x, y, z) : LD_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 45, 3, 4, 50, 5, LD_PAL.skinLit, 'skin_living');
        clearBox(-4, LD_EYE_Y, 6, 5, LD_EYE_Y + 1, 10);
        // Broad sturdy nose & soot-dusted eyebrows painted on `skin_living` (keeps head strictly 4 draws!)
        box(0, 46, 6, 1, 47, 7, LD_PAL.skinLit, 'skin_living');
        box(-3, LD_EYE_Y + 2, 5, -1, LD_EYE_Y + 2, 5, LD_PAL.browSoot, 'skin_living');
        box(2, LD_EYE_Y + 2, 5, 4, LD_EYE_Y + 2, 5, LD_PAL.browSoot, 'skin_living');

        // Signature RIVETED BRONZE-PLATED HARD-CAP DOME + broad ribbed rim (strictly y >= 51 above eyes!)
        ellipsoid(0.5, 53.6, -0.4, 6.2, 4.8, 6.0, (x, y, z) => {
          if (Math.abs(x - 0.5) <= 1.2 && y >= 55) return LD_PAL.rivetGold(x, y, z);
          if (y === 53 && (Math.abs(x) === 4 || Math.abs(z) === 4)) return LD_PAL.rivetGold(x, y, z);
          return y >= 55 ? helmLit(x, y, z) : helmMid(x, y, z);
        }, 'brass');
        // Thick riveted bronze hard-cap brim & rear neck guard
        ellipsoid(0.5, 52.0, -0.2, 7.0, 1.4, 6.8, helmDeep, 'brass');
        box(-5, 46, -6, 6, 52, -2, helmDeep, 'brass');
        // Chin-guard bronze cheek strap lugs framing face
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 5.6, 51.8, 0.2, 1.2], [0.5 + s * 5.4, 46.8, 0.6, 1.15]], helmMid, 'brass');
        }
        // Smooth rounded reinforcing cap ridge crest (maxY = 59 odd aligned!)
        ellipsoid(0.5, 57.6, -0.4, 2.2, 1.5, 3.0, LD_PAL.rivetGold, 'brass');

        // Signature GLOWING AMBER HEADLAMP CRYSTAL mounted in riveted brass bezel on cap front!
        box(-3, 53, 4, 4, 59, 7, helmMid, 'brass');
        ellipsoid(0.5, 56.0, 6.6, 3.0, 3.0, 1.6, LD_PAL.rivetGold, 'brass');
        // Radiant 2+ voxel-deep `emissive_rune` crystal lens (maxZ = 9 odd aligned, survives LOD1 brilliantly!)
        box(-1, 54, 6, 2, 58, 9, (x, y, z) => {
          const core = z >= 8 && Math.abs(x - 0.5) <= 0.7 && y >= 55 && y <= 57;
          if (core) return lampCore;
          if (z >= 7 && y >= 55 && y <= 57) return lampMid;
          return lampEdge;
        }, 'emissive_rune');
        // Protective brass lamp-cage bars framing outer edges (do NOT block center crystal!)
        box(-2, 54, 8, -2, 58, 9, helmDeep, 'brass');
        box(3, 54, 8, 3, 58, 9, helmDeep, 'brass');
        clearBox(-4, LD_EYE_Y, 6, 5, LD_EYE_Y + 1, 11);

        // Bright EMERALD EYES (nocturnal cavern scout!)
        symmetricEyes(LD_EYE_Y, LD_EYE_Z, {
          irisHex: 0x1ed96a,
          pupilHex: 0x072b16,
          glintHex: 0xf4fff8,
        });
      });

      // 3-4. Stocky ochre work-shirt rolled sleeves + thick soot-dusted leather mining gloves (2 draws each, -16..17 = 0% drift!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -11 : 12;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 38, 0], [loX, 18, -6], [hiX, 45, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.1, 37.5, 0.2, 4.1, 4.2, 4.2, 2.5, shirtCol, 'fabric');
          rod([[px - s * 2.8, 37.2, 0.0, 3.0], [px + s * 1.2, 36.2, 0.2, 2.9]], LD_PAL.shirtShade, 'fabric');
          rod(
            [
              [px + s * 2.0, 33.2, 0.4, 3.3],
              [px + s * 2.4, 29.2, 0.9, 3.1],
            ],
            LD_PAL.shirtShade,
            'fabric',
          );
          // Thick elbow-length soot-dusted leather mining gauntlets
          ellipsoid(px + s * 2.6, 28.4, 1.2, 3.5, 1.7, 3.6, LD_PAL.sootLit, 'fur');
          rod(
            [
              [px + s * 2.5, 27.6, 1.4, 3.2],
              [px + s * 2.8, 22.0, 2.1, 3.0],
            ],
            LD_PAL.sootMid,
            'fur',
          );
          ellipsoid(px + s * 2.8, 20.8, 2.6, 2.8, 2.6, 2.7, LD_PAL.sootDark, 'fur');
        });
      }

      // 5-6. Stocky dwarven miner boots & leather overalls legs grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -5 : 6;
        const loX = s < 0 ? -12 : 1;
        const hiX = s < 0 ? 0 : 13;
        part(`leg_${side}`, 'torso', [lx, 18, 0], [loX, 0, -6], [hiX, 24, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 20.5, 0.0, 4.1],
              [lx + s * 0.2, 11.0, 0.0, 3.9],
              [lx + s * 0.3, 4.0, 0.4, 3.8],
            ],
            (x, y, z) => (y >= 10 ? LD_PAL.sootMid(x, y, z) : LD_PAL.bootDark(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.3, 10.2, 0.2, 4.4, 1.6, 4.3, LD_PAL.sootLit, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, LD_PAL.bootDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, LD_PAL.bootDark, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, LD_PAL.sootMid, 'fur');
        });
      }
    },
  });
}

export const LANTERN_DELVER_ENTRY = buildFrontierEntry({
  id: LANTERN_DELVER_ID,
  name: '深井提灯勘探员',
  nameEn: 'Deepwell Lantern Delver',
  lore: '铜砧邦联深入幽暗菌窟的矮壮勘探员，头戴铆钉青铜安全盔与发光琥珀晶石矿灯，身穿煤灰厚革背带工装裤，背负装满原矿样本与岩锤的重帆布背囊，翡翠双眸在微光中格外敏锐。',
  biomeId: 'underdark_mycelium_cavern',
  polityId: 'commonwealth_copperanvil',
  profession: 'lantern_delver',
  subBiomes: ['underdark_mycelium_cavern', 'deepwell_salt_karst_darkriver', 'copperanvil_delves', 'survey_tunnels'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'stocky_humanoid_delver',
  role: 'deepwell_lantern_delver',
  voxelSizeMeters: LD_VS,
  bounds: LD_BOUNDS,
  sharedMaterialKeys: LD_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'frontier', 'traveler', 'delver', 'miner', 'friendly', 'biped', 'commonwealth_copperanvil'],
  combatStats: {
    level: 6,
    maxHp: 112,
    ac: 16,
    speed: 7.5,
    abilities: { STR: 15, DEX: 11, CON: 17, INT: 14, WIS: 15, CHA: 10 },
    actions: ['pickaxe_swing', 'headlamp_flare'],
    xpReward: 360,
  },
  sockets: [
    { socketId: 'head_lamp', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.20 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_pack', parentBoneId: 'torso', position: { x: 0, y: 0.20, z: -0.24 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.09, y: -0.42, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: LD_MOTION_PROFILE,
  eyeProfile: LD_EYE_PROFILE,
  eyeSockets: LD_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#33221a', eyelidHex: '#ad7f62' },
    mouth: { bone: 'head', lipHex: '#946150', backingHex: '#2b1610' },
    overlays: { eyeGlow01: 0.2, eyeGlowHex: '#1ed96a' },
  },
  speciesTaxonomy: LD_SPECIES,
  variantMatrix: LANTERN_DELVER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'brass', secondary: 'fur', fixed: 'emissive_rune' },
  buildVisual: buildDeepwellLanternDelverVisual,
});

// ============================================================================
// 5. Cinder Ashwatcher Ranger (`cinder_abyss_cult`, vs = 0.025m)
//    Charcoal-slate fire-resistant cloak & wide-brimmed ash-ranger hat,
//    brass-rimmed ember-goggle collar, glowing amber ward-charm on chest
//    (`emissive_rune`), scarred leather gauntlets, fierce amber-gold eyes.
//    Materials: ['fabric', 'fur', 'brass', 'emissive_rune', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const ASH_WATCHER_ID = 'npc_frt_cinder_ashwatcher_ranger';
const AW_VS = 0.025;
const AW_MATS = Object.freeze(['fabric', 'fur', 'brass', 'emissive_rune', 'skin_living', 'eye_cornea']);
const AW_HEAD_PIVOT_Y = 55;
const AW_EYE_Y = 60;
const AW_EYE_Z = 4;

const AW_PAL = Object.freeze({
  ashLit: paint('silk', 0x4c545e, { variance: 0.04 }),
  ashMid: paint('silk', 0x323840, { variance: 0.05 }),
  ashDeep: paint('silk', 0x1e2228, { variance: 0.05 }),
  scorchEdge: paint('silk', 0x7a3420, { variance: 0.05 }),
  leatherLit: paint('fur', 0x4f3a2e, { variance: 0.05 }),
  leatherMid: paint('fur', 0x33251d, { variance: 0.05 }),
  leatherDark: paint('fur', 0x1d1511, { variance: 0.04 }),
  scarMark: 0x8f5b44,
  brassLit: paint('metal', 0xf0c259, { variance: 0.04 }),
  brassMid: paint('metal', 0xb8892c, { variance: 0.05 }),
  brassDeep: paint('metal', 0x785518, { variance: 0.05 }),
  wardCore: 0xfff5c2,
  wardMid: 0xffa61a,
  wardEdge: 0xc9420a,
  goggleLens: 0xd96814,
  skinLit: paint('plaster', 0xd6b49c, { variance: 0.03 }),
  skinShade: paint('plaster', 0xae8e78, { variance: 0.04 }),
  browAsh: paint('plaster', 0x403a38, { variance: 0.04 }),
});

const AW_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.425, y: 0, z: -0.25 }),
  max: Object.freeze({ x: 0.425, y: 1.85, z: 0.25 }),
});

const AW_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.96,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.06,
  crestLag: 0.12,
  breathHz: 0.32,
  breath: 0.008,
  curiosity: 0.28,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.30,
});

const AW_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.28,
  moodTint: Object.freeze([0.96, 0.66, 0.10]),
});

const AW_EYE_SOCKETS = makeEyeSockets({
  eyeY: AW_EYE_Y,
  eyeZ: AW_EYE_Z,
  headPivotY: AW_HEAD_PIVOT_Y,
  vs: AW_VS,
  irisHex: '#f5a818',
  eyelidHex: '#a88772',
  nocturnal: true,
});

const AW_SPECIES = Object.freeze({
  clade: 'human_cinder_ashwatcher',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'FrontierWarden',
});

export const ASH_WATCHER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'ashwatcher_charcoal_ember',
    look: Object.freeze({ form: 'charcoal_ember', polity: 'cinder_abyss_cult' }),
    summaryZh: '余烬守灰游侠：炭岩防火大氅、宽檐灰游侠帽、黄铜护目镜颈圈、胸前琥珀符印与疤痕皮护手',
  }),
  Object.freeze({
    id: 'ashwatcher_basalt_cinder',
    look: Object.freeze({ form: 'basalt_cinder', polity: 'cinder_abyss_cult' }),
    summaryZh: '玄灰焦原哨卫：焦锈暗岩披风、氧化铜帽带、赤金护符与炭黑厚护腕',
  }),
]);

export function buildCinderAshwatcherRangerVisual(ctx = {}) {
  const isRust = ctx.look?.form === 'basalt_cinder';
  const cloakLit = isRust ? paint('silk', 0x5c3c36, { variance: 0.04 }) : AW_PAL.ashLit;
  const cloakMid = isRust ? paint('silk', 0x3b2622, { variance: 0.05 }) : AW_PAL.ashMid;
  const cloakDeep = isRust ? paint('silk', 0x241614, { variance: 0.05 }) : AW_PAL.ashDeep;
  const bandLit = isRust ? paint('metal', 0x8db89d, { variance: 0.04 }) : AW_PAL.brassLit;
  const bandMid = isRust ? paint('metal', 0x567d65, { variance: 0.05 }) : AW_PAL.brassMid;
  const wardCore = isRust ? 0xffe4d1 : AW_PAL.wardCore;
  const wardMid = isRust ? 0xff5a24 : AW_PAL.wardMid;

  return buildFrontierNpcRig({
    id: ASH_WATCHER_ID,
    voxelSizeMeters: AW_VS,
    ctx,
    motionProfile: AW_MOTION_PROFILE,
    materialKeys: AW_MATS,
    eyeSockets: AW_EYE_SOCKETS,
    speciesTaxonomy: AW_SPECIES,
    sculpt(part) {
      // 1. Torso: charcoal-slate fire-resistant cloak, brass-rimmed ember-goggle collar, glowing amber ward-charm (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 12, -14], [15, 58, 12], 'fabric', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Heavy fire-resistant charcoal tunic chest & waist
        superellipsoid(0.5, 46.2, 0.2, 8.2, 8.0, 5.4, 2.38, (x, y, z) => (
          z >= 3.5 ? cloakLit(x, y, z) : z <= -3 ? cloakDeep(x, y, z) : cloakMid(x, y, z)
        ), 'fabric');
        superellipsoid(0.5, 36.2, 0.0, 7.0, 5.5, 4.9, 2.34, cloakMid, 'fabric');

        // Inset internal torso neck stem (x in [-1,2], z in [-1,2], top y=54 clear of head base moire!)
        box(-1, 51, -1, 2, 54, 2, cloakDeep, 'fabric');

        // Flared scorched lower coat skirts (y = 14..32)
        for (let y = 14; y <= 32; y += 1) {
          const t = (32 - y) / 18;
          const hw = 6.8 + 2.5 * t;
          const zF = Math.round(5.0 + 1.1 * t);
          const zB = Math.round(-5.0 - 1.2 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (y <= 22 && Math.abs(x - 0.5) <= 0.7) continue;
            const scorch = y <= 16 || (y <= 18 && hash3(x, y, zF, 37) > 0.65);
            box(x, y, zF - 1, x, y, zF, scorch ? AW_PAL.scorchEdge : y >= 25 ? cloakLit : cloakMid, 'fabric');
            box(x, y, zB, x, y, zB + 1, scorch ? AW_PAL.scorchEdge : cloakDeep, 'fabric');
          }
        }

        // Sweeping CHARCOAL-SLATE FIRE-RESISTANT CLOAK draped close behind back (zero side-view daylight slit!)
        capeSheet(54, 14, -4.8, 8.8, 11.4, (t) => 0.8 + 3.0 * t, 3, (x, y, z, t) => {
          if (y <= 16) return AW_PAL.scorchEdge(x, y, z);
          if (y <= 19 && t > 0.85 && Math.sin((x - 0.5) * 0.9) > 0.1) return AW_PAL.scorchEdge(x, y, z);
          return Math.sin((x - 0.5) * 0.75) > 0.2 ? cloakLit(x, y, z) : cloakDeep(x, y, z);
        }, 'fabric');
        // Solid anchor bridge across shoulders & lower cloak hem anchor
        box(-8, 50, -6, 9, 53, 2, cloakMid, 'fabric');
        box(-6, 15, -10, 7, 17, -6, cloakDeep, 'fabric');
        // Cloak shoulder mantle wrap
        superellipsoid(0.5, 51.0, -0.3, 9.2, 2.4, 5.8, 2.38, cloakLit, 'fabric');

        // Leather cross-chest harness & heavy belt (maxZ = 7 aligned)
        rod([[-5.8, 51.2, 4.2, 1.2], [1.2, 41.0, 6.2, 1.15], [7.2, 33.0, 4.2, 1.15]], AW_PAL.leatherLit, 'fur');
        box(-8, 31, -6, 9, 34, 7, AW_PAL.leatherDark, 'fur');
        box(-2, 31, 6, 3, 34, 7, bandLit, 'brass');
        // Waist survival satchel on left hip
        box(-11, 22, -2, -7, 29, 3, AW_PAL.leatherMid, 'fur');
        box(-11, 25, 0, -9, 27, 2, bandLit, 'brass');

        // Signature BRASS-RIMMED EMBER-GOGGLE COLLAR resting snugly around throat/upper chest!
        // Strap band wrapping behind neck
        rod([[-5.8, 51.6, 3.0, 1.2], [-6.2, 52.0, -3.5, 1.2], [6.6, 52.0, -3.5, 1.2], [6.2, 51.6, 3.0, 1.2]], AW_PAL.leatherDark, 'fur');
        // Twin prominent brass goggle housings pushed cleanly down to y = 49..52 (clear of chin/eyes!)
        for (const gx of [-2.4, 3.4]) {
          ellipsoid(gx, 50.6, 5.6, 2.2, 2.1, 1.4, bandLit, 'brass');
          // Smoked ember-tinted glowing goggle lens recessed inside brass ring
          box(Math.round(gx - 0.5), 50, 6, Math.round(gx + 0.5), 51, 7, AW_PAL.goggleLens, 'emissive_rune');
        }
        // Brass nose-bridge joining twin goggles
        box(-1, 50, 5, 2, 51, 7, bandMid, 'brass');

        // Signature GLOWING AMBER WARD-CHARM medallion on chest (`emissive_rune` in raised `brass` bezel!)
        ellipsoid(0.5, 42.0, 5.8, 3.0, 3.6, 1.1, bandMid, 'brass');
        box(-2, 39, 5, 3, 45, 6, bandLit, 'brass');
        // Bold glowing diamond amber sigil (2 voxels deep in Z so it survives LOD1 brilliantly!)
        box(-1, 40, 5, 2, 44, 7, (x, y, z) => {
          const d = Math.abs(x - 0.5) * 1.1 + Math.abs(y - 42.0) * 0.78;
          if (d <= 1.2 && z >= 6) return wardCore;
          if (d <= 2.25) return wardMid;
          return AW_PAL.wardEdge;
        }, 'emissive_rune');
        // Brass ward bezel prongs
        for (const [cx, cy] of [[-2, 40], [3, 40], [-2, 44], [3, 44]]) {
          box(cx, cy, 6, cx, cy, 7, bandLit, 'brass');
        }
      });

      // 2. Head: ash-dusted stern face, wide-brimmed ash-ranger hat w/ brass band & pin, amber-gold eyes (4 draws)
      part('head', 'torso', [0, AW_HEAD_PIVOT_Y, 0], [-11, 52, -12], [12, 76, 12], 'skin_living', ({ box, clearBox, ellipsoid, rod, discRing, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, AW_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 4.9, 5.3, 4.8, (x, y, z) => (z >= 2.2 ? AW_PAL.skinLit(x, y, z) : AW_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, AW_PAL.skinLit, 'skin_living');
        clearBox(-4, AW_EYE_Y, 6, 5, AW_EYE_Y + 1, 10);
        // Sculpted nose & fierce ash-dark eyebrows on `skin_living` (keeps head strictly 4 draws!)
        box(0, 58, 6, 1, 59, 6, AW_PAL.skinLit, 'skin_living');
        box(-3, AW_EYE_Y + 2, 5, -1, AW_EYE_Y + 2, 5, AW_PAL.browAsh, 'skin_living');
        box(2, AW_EYE_Y + 2, 5, 4, AW_EYE_Y + 2, 5, AW_PAL.browAsh, 'skin_living');

        // Rear short ash-cloth cowl drape sheltering nape under wide hat
        box(-5, 55, -5, 6, 63, -2, cloakDeep, 'fabric');

        // Signature WIDE-BRIMMED ASH-RANGER HAT (crown strictly y >= 64, brim raised above eyes y >= 63!)
        discRing(0.5, 63.4, 0.0, 4.0, 9.2, 2, (x, y, z) => (
          Math.hypot(x - 0.5, z) >= 8.2 ? AW_PAL.scorchEdge(x, y, z) : cloakMid(x, y, z)
        ), 'fabric', (r, ang) => {
          // Subtle western-ranger curled side brim edges & pitched front/rear
          return Math.abs(Math.cos(ang)) * Math.max(0, r - 5.5) * 0.45;
        });
        // Tall tapered pinched ash-ranger crown (maxY = 73 odd aligned!)
        rod(
          [
            [0.5, 65.5, -0.2, 5.2, 2.2, 5.0],
            [0.5, 69.2, -0.4, 4.4, 2.2, 4.2],
            [0.5, 72.2, -0.6, 3.2, 1.4, 3.4],
          ],
          (x, y, z) => (y >= 71 ? cloakLit(x, y, z) : cloakMid(x, y, z)),
          'fabric',
        );
        // Gleaming riveted BRASS HATBAND & sleek front ashwatcher sigil pin!
        ellipsoid(0.5, 65.6, -0.2, 5.6, 0.95, 5.4, bandMid, 'brass');
        box(-1, 65, 5, 2, 67, 6, bandLit, 'brass');
        clearBox(-4, AW_EYE_Y, 6, 5, AW_EYE_Y + 1, 11);

        // Fierce AMBER-GOLD EYES gleaming beneath wide hat brim!
        symmetricEyes(AW_EYE_Y, AW_EYE_Z, {
          irisHex: 0xf5a818,
          pupilHex: 0x2e1702,
          glintHex: 0xfffce0,
        });
      });

      // 3-4. Charcoal fire-cloak sleeves + TALL SCARRED LEATHER GAUNTLETS (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 56, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.0, 48.6, 0.2, 3.7, 4.0, 3.8, 2.5, cloakLit, 'fabric');
          rod([[px - s * 1.6, 48.2, 0.0, 2.8], [px + s * 1.4, 47.2, 0.2, 2.6]], cloakMid, 'fabric');
          rod(
            [
              [px + s * 1.9, 44.0, 0.4, 2.9],
              [px + s * 2.5, 38.2, 1.1, 2.8],
            ],
            cloakMid,
            'fabric',
          );
          // Tall scarred flared dark-leather ranger gauntlets rising nearly to elbow
          superellipsoid(px + s * 2.7, 37.8, 1.2, 3.6, 1.8, 3.5, 2.4, AW_PAL.leatherLit, 'fur');
          rod(
            [
              [px + s * 2.6, 36.2, 1.4, 3.1],
              [px + s * 3.0, 31.2, 2.2, 2.9],
              [px + s * 3.1, 27.2, 2.9, 2.8],
            ],
            (x, y, z) => (
              ((Math.round(y) === 33 && Math.abs(x - (px + s * 3)) <= 1) || (Math.round(y) === 30 && z >= 3))
                ? AW_PAL.scarMark
                : AW_PAL.leatherDark(x, y, z)
            ),
            'fur',
          );
          ellipsoid(px + s * 3.1, 26.8, 3.3, 2.6, 2.6, 2.6, AW_PAL.leatherDark, 'fur');
        });
      }

      // 5-6. Soot-scarred ranger boots & dark ash riding leggings grounded y = 0..2 (1 draw each)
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
            (x, y, z) => (y >= 15 ? AW_PAL.leatherMid(x, y, z) : AW_PAL.leatherDark(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.3, 14.5, 0.2, 3.9, 1.6, 3.9, AW_PAL.leatherLit, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 4, AW_PAL.leatherDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, AW_PAL.leatherDark, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, AW_PAL.leatherMid, 'fur');
        });
      }
    },
  });
}

export const ASH_WATCHER_ENTRY = buildFrontierEntry({
  id: ASH_WATCHER_ID,
  name: '余烬守灰游侠',
  nameEn: 'Cinder Ashwatcher Ranger',
  lore: '焦烬荒林边缘的独行守夜人，身披边缘焦褐的炭岩防火大氅，头戴宽檐灰游侠帽，颈间挂着黄铜框冒烟护目镜，胸前嵌有一枚散发光芒的琥珀护符，疤痕累累的皮护手诉说着灰原鏖战，金珀双眸凌厉如炬。',
  biomeId: 'cinder_charred_thicket',
  polityId: 'cinder_abyss_cult',
  profession: 'ashwatcher_ranger',
  subBiomes: ['cinder_charred_thicket', 'obsidian_altar_camp', 'ash_wastes', 'cinder_ridge_watch'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'medium_humanoid_ranger',
  role: 'cinder_ashwatcher_ranger',
  voxelSizeMeters: AW_VS,
  bounds: AW_BOUNDS,
  sharedMaterialKeys: AW_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'frontier', 'traveler', 'ranger', 'ashwatcher', 'friendly', 'biped', 'cinder_abyss_cult'],
  combatStats: {
    level: 8,
    maxHp: 110,
    ac: 16,
    speed: 9.5,
    abilities: { STR: 13, DEX: 17, CON: 15, INT: 13, WIS: 16, CHA: 11 },
    actions: ['cinder_ward_slash', 'ash_smoke_step'],
    xpReward: 460,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.29, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'chest_ward', parentBoneId: 'torso', position: { x: 0, y: 0.28, z: 0.18 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.085, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: AW_MOTION_PROFILE,
  eyeProfile: AW_EYE_PROFILE,
  eyeSockets: AW_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#262120', eyelidHex: '#a88772' },
    mouth: { bone: 'head', lipHex: '#8a6254', backingHex: '#291612' },
    overlays: { eyeGlow01: 0.22, eyeGlowHex: '#f5a818' },
  },
  speciesTaxonomy: AW_SPECIES,
  variantMatrix: ASH_WATCHER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildCinderAshwatcherRangerVisual,
});

// ============================================================================
// 6. Sunspire Caravan Quartermaster (`sunspire_sultanate`, vs = 0.025m)
//    Flowing ivory-and-gold layered desert tunic, cobalt-and-gold wrapped
//    turban with brass jewel clasp, ledger-scroll case & brass balance scales
//    tucked at waist, dark espresso eyes.
//    Materials: ['silk', 'fabric', 'fur', 'brass', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const CARAVAN_QUARTERMASTER_ID = 'npc_frt_sunspire_caravan_quartermaster';
const CQ_VS = 0.025;
const CQ_MATS = Object.freeze(['silk', 'fabric', 'fur', 'brass', 'skin_living', 'eye_cornea']);
const CQ_HEAD_PIVOT_Y = 55;
const CQ_EYE_Y = 60;
const CQ_EYE_Z = 4;

const CQ_PAL = Object.freeze({
  ivoryLit: paint('silk', 0xf2ede0, { variance: 0.03 }),
  ivoryMid: paint('silk', 0xd9d1be, { variance: 0.04 }),
  ivoryShade: paint('silk', 0xb3a891, { variance: 0.04 }),
  cobaltLit: paint('silk', 0x2e58b8, { variance: 0.04 }),
  cobaltMid: paint('silk', 0x1e3c85, { variance: 0.05 }),
  cobaltDeep: paint('silk', 0x122454, { variance: 0.05 }),
  sashLit: paint('silk', 0xc94138, { variance: 0.04 }),
  sashMid: paint('silk', 0x912621, { variance: 0.05 }),
  parchment: paint('silk', 0xede0be, { variance: 0.03 }),
  goldLit: paint('metal', 0xf5d462, { variance: 0.04 }),
  goldMid: paint('metal', 0xc7982a, { variance: 0.05 }),
  goldDeep: paint('metal', 0x8a6518, { variance: 0.05 }),
  leatherLit: paint('fur', 0x6e4324, { variance: 0.05 }),
  leatherDark: paint('fur', 0x3b2212, { variance: 0.04 }),
  trouserLit: paint('silk', 0xe3d8c0, { variance: 0.04 }),
  bootTeal: paint('silk', 0x204047, { variance: 0.05 }),
  skinLit: paint('plaster', 0xdba378, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb07850, { variance: 0.04 }),
  browDark: paint('plaster', 0x3b2316, { variance: 0.04 }),
});

const CQ_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.225 }),
  max: Object.freeze({ x: 0.375, y: 1.8, z: 0.225 }),
});

const CQ_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.92,
  sway: 0.038,
  lateral: 0.018,
  counter: 0.05,
  crestLag: 0.12,
  breathHz: 0.32,
  breath: 0.008,
  curiosity: 0.32,
  windup: 0.28,
  strike: 0.14,
  recovery: 0.32,
});

const CQ_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.08,
  moodTint: Object.freeze([0.36, 0.20, 0.12]),
});

const CQ_EYE_SOCKETS = makeEyeSockets({
  eyeY: CQ_EYE_Y,
  eyeZ: CQ_EYE_Z,
  headPivotY: CQ_HEAD_PIVOT_Y,
  vs: CQ_VS,
  irisHex: '#3b2012',
  eyelidHex: '#ab744d',
});

const CQ_SPECIES = Object.freeze({
  clade: 'human_sunspire_quartermaster',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'CaravanQuartermaster',
});

export const CARAVAN_QUARTERMASTER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'quartermaster_ivory_cobalt',
    look: Object.freeze({ form: 'ivory_cobalt', polity: 'sunspire_sultanate' }),
    summaryZh: '日塔商队军需官：象牙金边叠层长袍、钴蓝金纹缠头巾与黄铜宝石扣、腰悬卷轴账筒与黄铜天平',
  }),
  Object.freeze({
    id: 'quartermaster_sand_emerald',
    look: Object.freeze({ form: 'sand_emerald', polity: 'sunspire_sultanate' }),
    summaryZh: '绿洲金沙掌柜：香槟沙金长袍、翡翠金线头巾、孔雀青腰带与红铜商贸天平',
  }),
]);

export function buildSunspireCaravanQuartermasterVisual(ctx = {}) {
  const isEmerald = ctx.look?.form === 'sand_emerald';
  const tunicLit = isEmerald ? paint('silk', 0xebd7b0, { variance: 0.03 }) : CQ_PAL.ivoryLit;
  const tunicMid = isEmerald ? paint('silk', 0xcbb388, { variance: 0.04 }) : CQ_PAL.ivoryMid;
  const turbanLit = isEmerald ? paint('silk', 0x268566, { variance: 0.04 }) : CQ_PAL.cobaltLit;
  const turbanMid = isEmerald ? paint('silk', 0x185c45, { variance: 0.05 }) : CQ_PAL.cobaltMid;
  const turbanDeep = isEmerald ? paint('silk', 0x0e382a, { variance: 0.05 }) : CQ_PAL.cobaltDeep;
  const sashLit = isEmerald ? paint('silk', 0x2eb3b8, { variance: 0.04 }) : CQ_PAL.sashLit;
  const sashMid = isEmerald ? paint('silk', 0x1a787d, { variance: 0.05 }) : CQ_PAL.sashMid;

  return buildFrontierNpcRig({
    id: CARAVAN_QUARTERMASTER_ID,
    voxelSizeMeters: CQ_VS,
    ctx,
    motionProfile: CQ_MOTION_PROFILE,
    materialKeys: CQ_MATS,
    eyeSockets: CQ_EYE_SOCKETS,
    speciesTaxonomy: CQ_SPECIES,
    sculpt(part) {
      // 1. Torso: ivory-and-gold layered desert tunic, cobalt mantle, ledger-scroll case & brass balance scales (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 12, -12], [15, 58, 12], 'silk', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Layered ivory desert tunic chest & waist with vertical gold border placket
        superellipsoid(0.5, 46.2, 0.2, 8.2, 8.0, 5.4, 2.38, (x, y, z) => (
          z >= 3.6 ? tunicLit(x, y, z) : z <= -3 ? CQ_PAL.ivoryShade(x, y, z) : tunicMid(x, y, z)
        ), 'silk');
        superellipsoid(0.5, 36.2, 0.0, 7.0, 5.4, 4.9, 2.34, tunicMid, 'silk');
        // Inset internal torso neck stem (x in [-1,2], z in [-1,2], top y=54 clear of head moire!)
        box(-1, 51, -1, 2, 54, 2, CQ_PAL.ivoryShade, 'silk');

        // Gold braided front placket & collar embroidery
        box(-1, 35, 5, 2, 52, 6, (x, y) => (
          Math.abs(x - 0.5) <= 0.6 ? CQ_PAL.goldLit(x, y, 6) : turbanMid(x, y, 6)
        ), 'brass');

        // Layered flowing desert tunic lower skirts (under-robe in `fabric` + outer split ivory-and-gold panels in `silk`)
        for (let y = 14; y <= 32; y += 1) {
          const t = (32 - y) / 18;
          const hw = 6.8 + 2.5 * t;
          const zF = Math.round(4.8 + 1.0 * t);
          const zB = Math.round(-4.8 - 1.1 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            const isGoldBorder = y === 17 || y === 18 || Math.abs(x - 0.5) >= hw - 0.8;
            if (y <= 24 && Math.abs(x - 0.5) <= 1.8) {
              // Inner cobalt pleated under-robe peeking through front slit
              box(x, y, zF - 1, x, y, zF, y === 15 ? CQ_PAL.goldLit : turbanMid, y === 15 ? 'brass' : 'fabric');
            } else {
              box(x, y, zF - 1, x, y, zF, isGoldBorder ? CQ_PAL.goldLit : y >= 25 ? tunicLit : tunicMid, isGoldBorder ? 'brass' : 'silk');
            }
            box(x, y, zB, x, y, zB + 1, isGoldBorder ? CQ_PAL.goldMid : tunicMid, isGoldBorder ? 'brass' : 'silk');
          }
        }

        // Flowing cobalt-and-gold draped shoulder mantle down back (minZ = -10 even aligned)
        capeSheet(53, 21, -5.2, 8.2, 10.2, (t) => 1.0 + 3.2 * t, 2, (x, y, z, t) => {
          if (y <= 23 || Math.abs(x - 0.5) >= 6.8 + 2.0 * t) return CQ_PAL.goldLit(x, y, z);
          if (y === 27 || y === 28) return CQ_PAL.goldMid(x, y, z);
          return Math.sin((x - 0.5) * 0.72) > 0.2 ? turbanLit(x, y, z) : turbanDeep(x, y, z);
        }, 'silk');
        box(-6, 22, -10, 7, 24, -7, turbanDeep, 'silk');
        // Draped cobalt neck-and-shoulder scarf loop framing chest
        rod([[-6.4, 52.2, 3.0, 2.0], [0.5, 50.8, 5.4, 1.9], [7.0, 52.2, 3.0, 2.0], [6.4, 52.6, -3.5, 2.0], [-6.0, 52.6, -3.5, 2.0]], turbanLit, 'silk');

        // Woven crimson/turquoise quartermaster waist sash (`fabric`) + leather belt (`fur`) + ornate brass buckle (maxZ = 7 aligned)
        box(-8, 30, -6, 9, 34, 6, (x, y) => (y === 30 || y === 34 ? sashLit(x, y, 6) : sashMid(x, y, 6)), 'fabric');
        box(-8, 31, -6, 9, 33, 7, CQ_PAL.leatherDark, 'fur');
        box(-2, 31, 6, 3, 34, 7, CQ_PAL.goldLit, 'brass');

        // Signature LEDGER-SCROLL CASE tucked at RIGHT hip (`fur` leather cylinder + `brass` end-caps + ivory parchment!)
        box(7, 26, -2, 10, 32, 3, CQ_PAL.leatherLit, 'fur');
        rod(
          [
            [8.8, 22.0, 1.2, 2.0, 2.0, 2.0],
            [9.6, 28.0, 2.2, 2.1, 2.1, 2.1],
            [10.4, 33.5, 3.0, 2.1, 2.1, 2.1],
          ],
          (x, y) => (y >= 31 || y <= 24 ? CQ_PAL.leatherDark(x, y, 2) : CQ_PAL.leatherLit(x, y, 2)),
          'fur',
        );
        // Brass end caps on scroll case
        ellipsoid(8.8, 22.0, 1.2, 2.2, 1.0, 2.2, CQ_PAL.goldLit, 'brass');
        ellipsoid(10.4, 33.5, 3.0, 2.2, 1.0, 2.2, CQ_PAL.goldLit, 'brass');
        // Rolled ivory parchment scroll peeking crisply out open top of ledger case!
        box(10, 34, 2, 11, 37, 4, CQ_PAL.parchment, 'fabric');

        // Signature BRASS BALANCE SCALES dangling cleanly on LEFT hip belt (solid 2-vox rods for LOD1 survival!)
        box(-10, 29, -1, -7, 33, 3, CQ_PAL.leatherDark, 'fur');
        // Hook mount & central vertical scale pillar anchored flush into hip belt
        box(-10, 27, 0, -8, 32, 2, CQ_PAL.goldLit, 'brass');
        // Horizontal balance T-beam spanning front-to-back along Z so it reads crisply from side AND 3/4!
        box(-11, 26, -3, -9, 27, 5, CQ_PAL.goldLit, 'brass');
        // Twin vertical chain rods hanging 2 balanced weighing pans solidly (zero floating voxels!)
        box(-11, 21, -3, -10, 26, -2, CQ_PAL.goldMid, 'brass');
        box(-11, 21, 3, -10, 26, 4, CQ_PAL.goldMid, 'brass');
        // Twin gleaming flared brass scale pans
        box(-12, 20, -4, -9, 21, -1, CQ_PAL.goldLit, 'brass');
        box(-12, 20, 2, -9, 21, 5, CQ_PAL.goldLit, 'brass');
      });

      // 2. Head: warm sun-bronzed face, cobalt-and-gold wrapped turban w/ ornate brass jewel clasp, espresso eyes (4 draws)
      part('head', 'torso', [0, CQ_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 74, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, CQ_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.5, 0.2, 4.9, 5.3, 4.8, (x, y, z) => (z >= 2.2 ? CQ_PAL.skinLit(x, y, z) : CQ_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, CQ_PAL.skinLit, 'skin_living');
        clearBox(-4, CQ_EYE_Y, 6, 5, CQ_EYE_Y + 1, 10);
        // Sculpted nose & crisp dark espresso brows painted on `skin_living` (keeps head strictly 4 draws!)
        box(0, 58, 6, 1, 59, 6, CQ_PAL.skinLit, 'skin_living');
        box(-3, CQ_EYE_Y + 2, 5, -1, CQ_EYE_Y + 2, 5, CQ_PAL.browDark, 'skin_living');
        box(2, CQ_EYE_Y + 2, 5, 4, CQ_EYE_Y + 2, 5, CQ_PAL.browDark, 'skin_living');

        // Signature VOLUMINOUS COBALT-AND-GOLD WRAPPED TURBAN (strictly y >= 63 above eye row, maxY = 71 odd aligned!)
        ellipsoid(0.5, 66.4, -0.4, 6.8, 4.8, 6.6, (x, y, z) => {
          // Layered diagonal wrap folds in cobalt & gleaming gold ribbon stripes!
          const fold = Math.sin(y * 1.45 + (x - 0.5) * 0.45);
          if (fold > 0.65) return CQ_PAL.goldLit(x, y, z);
          return y >= 68 ? turbanLit(x, y, z) : z >= 2 ? turbanMid(x, y, z) : turbanDeep(x, y, z);
        }, 'silk');
        // Sweeping thick side turban rolls creating unmistakable silhouette!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.8, 64.6, 4.0, 2.2],
              [0.5 + s * 5.8, 66.2, 0.2, 2.4],
              [0.5 + s * 4.4, 65.4, -4.4, 2.2],
            ],
            turbanLit,
            'silk',
          );
        }
        // Central turban crown cap (maxY = 71 odd aligned)
        box(-2, 69, -2, 3, 71, 2, turbanLit, 'silk');
        // Draped cobalt shoulder tail cascading neatly behind head
        rod([[0.5, 65.0, -5.0, 3.0, 2.2, 2.2], [0.5, 59.5, -6.2, 2.4, 2.4, 1.8]], turbanMid, 'silk');

        // Signature ORNATE BRASS JEWEL CLASP centered high on front turban wrap!
        ellipsoid(0.5, 65.8, 6.0, 2.0, 2.4, 1.2, CQ_PAL.goldLit, 'brass');
        box(0, 65, 6, 1, 67, 7, CQ_PAL.goldLit, 'brass');
        box(-1, 67, 5, 2, 69, 6, CQ_PAL.goldMid, 'brass');
        clearBox(-4, CQ_EYE_Y, 6, 5, CQ_EYE_Y + 1, 11);

        // Crisp DARK ESPRESSO EYES
        symmetricEyes(CQ_EYE_Y, CQ_EYE_Z, {
          irisHex: 0x3b2012,
          pupilHex: 0x100804,
          glintHex: 0xffffff,
          scleraHex: 0xf7f4ed,
        });
      });

      // 3-4. Billowing ivory desert sleeves with cobalt-and-gold cuffs & sun-bronzed hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -16 : 6;
        const hiX = s < 0 ? -5 : 17;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 56, 8], 'silk', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.9, 48.6, 0.2, 3.5, 4.0, 3.7, 2.5, tunicLit, 'silk');
          rod([[px - s * 1.5, 48.0, 0.0, 2.8], [px + s * 1.4, 47.2, 0.2, 2.6]], tunicMid, 'silk');
          rod(
            [
              [px + s * 1.8, 44.0, 0.4, 2.9],
              [px + s * 2.5, 36.0, 1.4, 3.0],
              [px + s * 2.7, 31.0, 2.1, 2.9],
            ],
            (x, y, z) => (y <= 32.5 ? CQ_PAL.goldLit(x, y, z) : y <= 34.5 ? turbanLit(x, y, z) : z >= 1.2 ? tunicLit(x, y, z) : tunicMid(x, y, z)),
            'silk',
          );
          ellipsoid(px + s * 2.8, 27.4, 2.8, 2.1, 2.4, 2.2, CQ_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Billowing cream desert trousers & dark-teal turned-toe caravan boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fabric', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.8],
              [lx + s * 0.3, 16.5, 0.0, 4.0],
              [lx + s * 0.4, 6.0, 0.4, 3.0],
            ],
            (x, y, z) => (y >= 11 ? CQ_PAL.trouserLit(x, y, z) : CQ_PAL.bootTeal(x, y, z)),
            'fabric',
          );
          ellipsoid(lx + s * 0.3, 11.2, 0.2, 3.6, 1.5, 3.6, CQ_PAL.goldMid, 'fabric');
          box(lx - 3, 0, -4, lx + 3, 2, 4, CQ_PAL.bootTeal, 'fabric');
          box(lx - 2, 0, 5, lx + 2, 2, 7, CQ_PAL.bootTeal, 'fabric');
          box(lx - 2, 3, -3, lx + 2, 4, 4, turbanMid, 'fabric');
        });
      }
    },
  });
}

export const CARAVAN_QUARTERMASTER_ENTRY = buildFrontierEntry({
  id: CARAVAN_QUARTERMASTER_ID,
  name: '日塔商队军需官',
  nameEn: 'Sunspire Caravan Quartermaster',
  lore: '穿行琥珀峡谷荒漠商路的日塔军需掌柜，身着象牙金边叠层长袍，头戴钴蓝金线缠头巾并别有精致黄铜宝石扣，右腰插着露角羊皮卷轴账筒，左腰悬垂双盘黄铜天平，深褐双眸精明沉着。',
  biomeId: 'amber_canyon_badlands',
  polityId: 'sunspire_sultanate',
  profession: 'caravan_quartermaster',
  subBiomes: ['amber_canyon_badlands', 'sunspire_dunes', 'oasis_bazaars', 'caravan_roads'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'medium_humanoid_merchant',
  role: 'sunspire_caravan_quartermaster',
  voxelSizeMeters: CQ_VS,
  bounds: CQ_BOUNDS,
  sharedMaterialKeys: CQ_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'frontier', 'traveler', 'quartermaster', 'merchant', 'friendly', 'biped', 'sunspire_sultanate'],
  combatStats: {
    level: 5,
    maxHp: 82,
    ac: 14,
    speed: 8.5,
    abilities: { STR: 10, DEX: 13, CON: 12, INT: 16, WIS: 15, CHA: 17 },
    actions: ['ledger_strike', 'caravan_supply_toss'],
    xpReward: 290,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hip_scroll_R', parentBoneId: 'torso', position: { x: 0.24, y: -0.05, z: 0.06 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hip_scales_L', parentBoneId: 'torso', position: { x: -0.26, y: -0.15, z: 0.02 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: CQ_MOTION_PROFILE,
  eyeProfile: CQ_EYE_PROFILE,
  eyeSockets: CQ_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#24140b', eyelidHex: '#ab744d' },
    mouth: { bone: 'head', lipHex: '#945b44', backingHex: '#2b1610' },
    overlays: { eyeGlow01: 0.06, eyeGlowHex: '#3b2012' },
  },
  speciesTaxonomy: CQ_SPECIES,
  variantMatrix: CARAVAN_QUARTERMASTER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'silk', secondary: 'brass', fixed: 'fabric' },
  buildVisual: buildSunspireCaravanQuartermasterVisual,
});
