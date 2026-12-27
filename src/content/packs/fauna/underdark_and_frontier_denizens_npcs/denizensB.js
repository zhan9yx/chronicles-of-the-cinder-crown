/**
 * @file src/content/packs/fauna/underdark_and_frontier_denizens_npcs/denizensB.js
 * Three articulated mire, volcanic, and desert frontier denizen NPCs (vs = 0.025m..0.026m):
 *   4. `npc_udk_mistfen_reed_apothecary` (`mistfen_willow_mire`, `rivervale_confederacy`, vs = 0.025m)
 *   5. `npc_udk_cinder_obsidian_smith` (`volcanic_ashfall`, `cinder_abyss`, vs = 0.026m)
 *   6. `npc_udk_sunspire_star_astronomer` (`amber_canyon_badlands`, `sunspire_sultanate`, vs = 0.025m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildDenizenEntry,
  buildDenizenNpcRig,
  hash3,
  makeEyeSockets,
} from './denizenRigKit.js';

// ============================================================================
// 4. Mistfen Reed Apothecary (`mistfen_willow_mire`, `rivervale_confederacy`, vs = 0.025m)
//    Wide conical reed-hatted swamp herbalist in oiled bog-green waxcloth
//    cloak, scarfed chin, wooden tonic-vial bandolier, and glowing golden
//    marsh-lantern clasp (`emissive_rune`).
//    Materials: ['fabric', 'thatch', 'timber', 'glass', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const MISTFEN_APOTHECARY_ID = 'npc_udk_mistfen_reed_apothecary';
const MA_VS = 0.025;
const MA_MATS = Object.freeze(['fabric', 'thatch', 'timber', 'glass', 'emissive_rune', 'skin_living', 'eye_cornea']);
const MA_HEAD_PIVOT_Y = 53;
const MA_EYE_Y = 58;
const MA_EYE_Z = 4;

const MA_PAL = Object.freeze({
  cloakLit: paint('plaster', 0x3b5944, { variance: 0.04 }),
  cloakMid: paint('plaster', 0x294031, { variance: 0.04 }),
  cloakDeep: paint('plaster', 0x19291e, { variance: 0.05 }),
  scarfLit: paint('plaster', 0x87916f, { variance: 0.04 }),
  scarfShade: paint('plaster', 0x5c6649, { variance: 0.04 }),
  reedLit: paint('plaster', 0xc9b06b, { variance: 0.04 }),
  reedMid: paint('plaster', 0x9c8243, { variance: 0.05 }),
  reedDeep: paint('plaster', 0x6b5727, { variance: 0.05 }),
  woodLit: paint('timber', 0x6e4b2c, { variance: 0.04 }),
  woodDark: paint('timber', 0x402a17, { variance: 0.05 }),
  vialEmerald: 0x4be09d,
  vialAmber: 0xf2b138,
  vialViolet: 0xb273f0,
  skinLit: paint('plaster', 0xcfb295, { variance: 0.03 }),
  skinShade: paint('plaster', 0xa6896d, { variance: 0.04 }),
  bootDark: paint('plaster', 0x2d241c, { variance: 0.04 }),
  lanternCore: 0xfff7c2,
  lanternMid: 0xffc633,
  lanternEdge: 0xc27708,
});

const MA_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.425, y: 0, z: -0.350 }),
  max: Object.freeze({ x: 0.425, y: 1.800, z: 0.350 }),
});

const MA_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.80,
  sway: 0.034,
  lateral: 0.018,
  counter: 0.038,
  crestLag: 0.12,
  breathHz: 0.25,
  breath: 0.008,
  curiosity: 0.30,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.36,
});

const MA_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.26,
  moodTint: Object.freeze([0.78, 0.86, 0.28]),
});

const MA_EYE_SOCKETS = makeEyeSockets({
  eyeY: MA_EYE_Y,
  eyeZ: MA_EYE_Z,
  headPivotY: MA_HEAD_PIVOT_Y,
  vs: MA_VS,
  irisHex: '#6c9c24',
  eyelidHex: '#9e8165',
  nocturnal: true,
});

const MA_SPECIES = Object.freeze({
  clade: 'human_mistfen_apothecary',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'MireApothecary',
});

export const MISTFEN_APOTHECARY_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'apothecary_bog_waxcloth',
    look: Object.freeze({ form: 'bog_waxcloth', polity: 'rivervale_confederacy' }),
    summaryZh: '雾泽苇笠药师：宽檐编苇斗笠、苔绿油布斗篷、围巾遮颔、木框药剂瓶斜带与暖金沼灯胸扣',
  }),
  Object.freeze({
    id: 'apothecary_amber_peat',
    look: Object.freeze({ form: 'amber_peat', polity: 'rivervale_confederacy' }),
    summaryZh: '琥珀泥炭调药师：栗褐油蜡披风、深色柳皮笠帽、海青沼灯胸扣与琥珀药瓶',
  }),
]);

export function buildMistfenReedApothecaryVisual(ctx = {}) {
  const isPeat = ctx.look?.form === 'amber_peat';
  const cloakLit = isPeat ? paint('plaster', 0x6b4c30, { variance: 0.04 }) : MA_PAL.cloakLit;
  const cloakMid = isPeat ? paint('plaster', 0x4d3520, { variance: 0.04 }) : MA_PAL.cloakMid;
  const cloakDeep = isPeat ? paint('plaster', 0x302013, { variance: 0.05 }) : MA_PAL.cloakDeep;
  const reedLit = isPeat ? paint('plaster', 0xa68952, { variance: 0.04 }) : MA_PAL.reedLit;
  const reedMid = isPeat ? paint('plaster', 0x7d6235, { variance: 0.05 }) : MA_PAL.reedMid;
  const lCore = isPeat ? 0xe0fff8 : MA_PAL.lanternCore;
  const lMid = isPeat ? 0x38d9b8 : MA_PAL.lanternMid;
  const lEdge = isPeat ? 0x0e7869 : MA_PAL.lanternEdge;

  return buildDenizenNpcRig({
    id: MISTFEN_APOTHECARY_ID,
    voxelSizeMeters: MA_VS,
    ctx,
    motionProfile: MA_MOTION_PROFILE,
    materialKeys: MA_MATS,
    eyeSockets: MA_EYE_SOCKETS,
    speciesTaxonomy: MA_SPECIES,
    sculpt(part) {
      // 1. Torso: oiled bog-green waxcloth cloak, diagonal wooden tonic-vial bandolier, glowing marsh-lantern clasp (4 draws)
      part('torso', 'root', [0, 30, 0], [-14, 4, -14], [15, 56, 12], 'fabric', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, emissiveGem, rod }) => {
        superellipsoid(0.5, 44.5, 0.2, 8.2, 8.0, 5.2, 2.36, (x, y, z) => (
          z >= 3.2 ? cloakLit(x, y, z) : z <= -2.6 ? cloakDeep(x, y, z) : cloakMid(x, y, z)
        ), 'fabric');
        superellipsoid(0.5, 34.8, 0.0, 7.2, 5.6, 5.0, 2.32, cloakMid, 'fabric');
        // Inset internal neck stem strictly in x in [-1,2], z in [-1,2]
        box(-1, 49, -1, 2, 54, 2, cloakDeep, 'fabric');

        // Heavy oiled shoulder capelet & layered scarf cowl base
        superellipsoid(0.5, 50.6, -0.2, 9.6, 2.8, 6.2, 2.4, (x, y, z) => (
          y >= 52 ? cloakLit(x, y, z) : cloakMid(x, y, z)
        ), 'fabric');
        box(-5, 51, -4, 6, 53, 4, MA_PAL.scarfShade, 'fabric');

        // Waxcloth coat skirt flaring down to y = 6 over bog boots (recessed rear panel prevents cape bleed!)
        royalSkirt({
          yTop: 32,
          yBot: 6,
          hwTop: 6.8,
          hwBot: 9.8,
          zFTop: 5.0,
          zFBot: 6.6,
          zBTop: -4.6,
          zBBot: -5.4,
          slitBelow: 18,
          slitHalfW: 1.5,
          pleatAmp: 0.35,
          thick: 2,
          shadeFn: (x, y, z) => (
            y <= 8 ? MA_PAL.bootDark(x, y, z) : z > 0 ? cloakMid(x, y, z) : cloakDeep(x, y, z)
          ),
          mat: 'fabric',
        });

        // Sweeping back waxcloth cloak reaching y = 4 (minZ = -14 aligned cleanly, clear of inner skirt!)
        capeSheet(52, 4, -5.8, 9.4, 12.2, (t) => 1.0 + 5.6 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          if (y <= 6 || ax >= 8.2 + 2.4 * t) return MA_PAL.scarfShade(x, y, z);
          return Math.sin((x - 0.5) * 0.52) > 0.2 ? cloakLit(x, y, z) : y < 18 ? cloakDeep(x, y, z) : cloakMid(x, y, z);
        }, 'fabric');
        box(-11, 4, -14, 12, 6, -10, cloakDeep, 'fabric');
        box(-9, 48, -6, 10, 52, 2, cloakMid, 'fabric');

        // Signature DIAGONAL WOODEN TONIC-VIAL BANDOLIER (`timber` + `glass` flasks)
        rod(
          [
            [-6.4, 49.0, 4.6, 1.4],
            [-2.2, 42.6, 5.8, 1.4],
            [2.4, 36.2, 5.9, 1.4],
            [6.4, 30.8, 5.0, 1.4],
          ],
          MA_PAL.woodDark,
          'timber',
        );
        rod(
          [
            [-6.4, 49.0, -3.2, 1.3],
            [-1.0, 41.0, -6.0, 1.3],
            [5.8, 31.2, -5.6, 1.3],
          ],
          MA_PAL.woodDark,
          'timber',
        );
        // Three bright translucent corked tonic vials along the front bandolier (`glass`)
        for (const [vx, vy, vz, vCol] of [
          [-4.2, 45.2, 6.2, 0x52f5b4],
          [-0.2, 39.2, 6.6, 0xffe066],
          [3.6, 33.8, 6.4, 0xc98aff],
        ]) {
          box(vx, vy, vz, vx + 1, vy + 2, vz + 1, vCol, 'glass');
          box(vx, vy + 3, vz, vx + 1, vy + 3, vz, MA_PAL.woodLit, 'timber');
        }

        // Woven hip herb basket & wooden belt buckle
        box(-8, 29, -6, 9, 32, 6, MA_PAL.woodDark, 'timber');
        box(-11, 22, -4, -7, 29, 4, (x, y) => (
          y % 2 === 0 ? MA_PAL.woodLit(x, y, 4) : MA_PAL.woodDark(x, y, 4)
        ), 'timber');

        // Signature GLOWING GOLDEN MARSH-LANTERN CLASP on right chest lapel (`emissive_rune` with open timber top/bottom caps!)
        box(3, 42, 4, 8, 43, 7, MA_PAL.woodDark, 'timber');
        box(3, 48, 4, 8, 49, 7, MA_PAL.woodDark, 'timber');
        box(4, 43, 4, 7, 48, 5, MA_PAL.woodDark, 'timber');
        emissiveGem(4, 44, 6, 7, 47, 7, { coreHex: lCore, midHex: lMid, edgeHex: lEdge });
      });

      // 2. Head: watchful amber-green eyes, scarfed chin wrap, wide conical woven reed hat (4 draws)
      part('head', 'torso', [0, MA_HEAD_PIVOT_Y, 0], [-14, 50, -14], [15, 73, 14], 'skin_living', ({ box, clearBox, ellipsoid, conicalCap, symmetricEyes }) => {
        box(-2, 52, -2, 3, 56, 3, MA_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 58.6, 0.2, 4.9, 5.1, 4.8, (x, y, z) => (
          z >= 2.2 ? MA_PAL.skinLit(x, y, z) : MA_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 55, 3, 4, 60, 5, MA_PAL.skinLit, 'skin_living');
        box(0, 57, 6, 1, 57, 6, MA_PAL.skinLit, 'skin_living');

        // Signature SCARFED CHIN & LOWER-FACE WRAP (`fabric`, strictly y <= MA_EYE_Y - 1!)
        ellipsoid(0.5, 54.4, 0.6, 5.5, 3.1, 5.5, (x, y, z) => (
          Math.floor(y + Math.abs(x - 0.5) * 0.25) % 2 === 0 ? MA_PAL.scarfLit(x, y, z) : MA_PAL.scarfShade(x, y, z)
        ), 'fabric');
        box(-4, 54, 4, 5, 56, 6, (x, y, z) => (
          y === 56 ? MA_PAL.scarfLit(x, y, z) : MA_PAL.scarfShade(x, y, z)
        ), 'fabric');
        // Draped scarf tail flowing slightly down back of neck
        box(-2, 51, -6, 3, 54, -4, MA_PAL.scarfShade, 'fabric');

        // Signature WIDE CONICAL WOVEN REED HAT (`thatch`, yBase = 62..71, rBase = 12.8 -> organic radial straw weave!)
        conicalCap({
          cx: 0.5,
          cz: 0.0,
          yBase: 62,
          yTop: 71,
          rBase: 12.8,
          rTop: 0.9,
          curve: 0.88,
          thick: 2,
          shadeFn: (x, y, z, t) => {
            const ang = Math.atan2(z, x - 0.5);
            const weave = Math.sin(ang * 10.0) * 0.55 + Math.cos(y * 1.15) * 0.45;
            if (y <= 62 || t >= 0.88) return MA_PAL.reedDeep(x, y, z);
            return weave > 0.25 ? reedLit(x, y, z) : weave < -0.35 ? MA_PAL.reedDeep(x, y, z) : reedMid(x, y, z);
          },
          mat: 'thatch',
        });
        // Tapered bound reed peak & cardinal rim anchors guaranteeing exact even/odd LOD1 alignment
        box(0, 70, -1, 1, 71, 0, MA_PAL.reedDeep, 'thatch');
        box(-12, 62, -1, -11, 63, 2, MA_PAL.reedDeep, 'thatch');
        box(12, 62, -1, 13, 63, 2, MA_PAL.reedDeep, 'thatch');
        box(-1, 62, -12, 2, 63, -11, MA_PAL.reedDeep, 'thatch');
        box(-1, 62, 12, 2, 63, 13, MA_PAL.reedDeep, 'thatch');
        // Braided moss-linen hatband wrapping base of crown inside rim
        ellipsoid(0.5, 62.6, 0.0, 6.2, 1.4, 5.9, MA_PAL.scarfShade, 'fabric');

        clearBox(-4, MA_EYE_Y, 6, 5, MA_EYE_Y + 2, 14);
        symmetricEyes(MA_EYE_Y, MA_EYE_Z, {
          irisHex: isPeat ? 0x26b0b5 : 0x6c9c24,
          pupilHex: 0x0c1c05,
          glintHex: 0xfffef0,
        });
      });

      // 3-4. Waxcloth sleeves & weathered apothecary hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 47, 0], [loX, 22, -6], [hiX, 54, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.8, 46.8, 0.2, 3.9, 4.0, 3.9, 2.45, cloakLit, 'fabric');
          rod([[px - s * 1.8, 47.0, 0.0, 3.1], [px + s * 1.2, 45.8, 0.2, 2.9]], cloakMid, 'fabric');
          rod(
            [
              [px + s * 1.8, 42.2, 0.4, 3.0],
              [px + s * 2.5, 34.4, 1.4, 3.0],
              [px + s * 2.9, 29.0, 2.2, 3.4],
            ],
            (_x, y) => (y <= 30 ? MA_PAL.scarfShade : y >= 37 ? cloakLit : cloakMid),
            'fabric',
          );
          ellipsoid(px + s * 3.0, 25.8, 2.9, 2.0, 2.3, 2.1, MA_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Mud-dark oiled bog boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 25, 0], [loX, 0, -6], [hiX, 30, 8], 'fabric', ({ rod, box }) => {
          rod(
            [
              [lx, 27.0, 0.0, 3.3],
              [lx + s * 0.2, 14.5, 0.0, 3.1],
              [lx + s * 0.3, 3.8, 0.3, 3.0],
            ],
            MA_PAL.bootDark,
            'fabric',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 4, MA_PAL.bootDark, 'fabric');
          box(lx - 2, 0, 5, lx + 2, 2, 6, MA_PAL.scarfShade, 'fabric');
        });
      }
    },
  });
}

export const MISTFEN_APOTHECARY_ENTRY = buildDenizenEntry({
  id: MISTFEN_APOTHECARY_ID,
  name: '雾泽苇笠药师',
  nameEn: 'Mistfen Reed Apothecary',
  lore: '河谷邦联雾泽沼地间独行的草药师，头戴宽檐编苇尖顶斗笠，灰苔围巾遮住下颌，身披防潮油布斗篷，斜挎木框琉璃药剂带，胸前暖金沼灯胸扣拨开厚重泽雾。',
  biomeId: 'mistfen_willow_mire',
  subBiomeId: 'mistfen_willow_mire',
  polityId: 'rivervale_confederacy',
  belt: 'wetland_frontier',
  settlementType: 'mire_stilt_hamlet',
  profession: 'reed_apothecary',
  subBiomes: ['mistfen_willow_mire', 'willow_marshes', 'bog_shrines', 'apothecary_glades'],
  climateTags: ['wetland', 'misty', 'temperate_humid'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'wetland_humanoid_apothecary',
  role: 'mistfen_reed_apothecary',
  voxelSizeMeters: MA_VS,
  bounds: MA_BOUNDS,
  sharedMaterialKeys: MA_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'denizen', 'mire', 'wetland', 'apothecary', 'herbalist', 'friendly', 'biped', 'rivervale_confederacy'],
  combatStats: {
    level: 9,
    maxHp: 128,
    ac: 15,
    speed: 8.5,
    abilities: { STR: 10, DEX: 14, CON: 14, INT: 16, WIS: 17, CHA: 13 },
    actions: ['marsh_tonic', 'spore_ward_mist'],
    xpReward: 540,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.44, z: 0.0 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.56, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hip_basket', parentBoneId: 'torso', position: { x: -0.22, y: -0.10, z: 0.0 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: MA_MOTION_PROFILE,
  eyeProfile: MA_EYE_PROFILE,
  eyeSockets: MA_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f402f', eyelidHex: '#9e8165' },
    mouth: { bone: 'head', lipHex: '#8a6b54', backingHex: '#2b1e15' },
    overlays: { eyeGlow01: 0.24, eyeGlowHex: '#ffc633' },
  },
  speciesTaxonomy: MA_SPECIES,
  variantMatrix: MISTFEN_APOTHECARY_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 14, primary: 'thatch', secondary: 'fabric', fixed: 'emissive_rune' },
  buildVisual: buildMistfenReedApothecaryVisual,
});

// ============================================================================
// 5. Cinder Obsidian Smith (`volcanic_ashfall`, `cinder_abyss`, vs = 0.026m, rarityTier = 4)
//    Fire-scarred volcanic forge-master in heavy riveted dark-iron leather
//    apron, brass-rimmed heat-visor browband, ember-etched shoulder guards,
//    and glowing molten-forge rune insignia (`emissive_rune`).
//    Materials: ['fur', 'iron', 'brass', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const CINDER_SMITH_ID = 'npc_udk_cinder_obsidian_smith';
const CS_VS = 0.026;
const CS_MATS = Object.freeze(['fur', 'iron', 'brass', 'emissive_rune', 'skin_living', 'eye_cornea']);
const CS_HEAD_PIVOT_Y = 55;
const CS_EYE_Y = 60;
const CS_EYE_Z = 4;

const CS_PAL = Object.freeze({
  ironLit: paint('metal', 0x565966, { variance: 0.04 }),
  ironMid: paint('metal', 0x343640, { variance: 0.04 }),
  ironDark: paint('metal', 0x1c1d24, { variance: 0.05 }),
  apronLit: paint('fur', 0x633b2a, { variance: 0.04 }),
  apronMid: paint('fur', 0x45281c, { variance: 0.04 }),
  apronDark: paint('fur', 0x241510, { variance: 0.05 }),
  brassLit: paint('metal', 0xd69f42, { variance: 0.03 }),
  brassMid: paint('metal', 0x9c6e26, { variance: 0.04 }),
  brassDeep: paint('metal', 0x5c3e12, { variance: 0.05 }),
  skinLit: paint('plaster', 0xb37f66, { variance: 0.03 }),
  skinShade: paint('plaster', 0x7d5342, { variance: 0.04 }),
  skinScar: paint('plaster', 0xd6b09a, { variance: 0.02 }),
  hairSoot: paint('fur', 0x1f1b1c, { variance: 0.04 }),
  hairAsh: paint('fur', 0x423a38, { variance: 0.04 }),
  emberCore: 0xfff5b8,
  emberMid: 0xff8014,
  emberEdge: 0xb82406,
});

const CS_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.546, y: 0, z: -0.234 }),
  max: Object.freeze({ x: 0.546, y: 1.820, z: 0.234 }),
});

const CS_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.78,
  sway: 0.032,
  lateral: 0.018,
  counter: 0.046,
  crestLag: 0.05,
  breathHz: 0.27,
  breath: 0.009,
  curiosity: 0.20,
  windup: 0.42,
  strike: 0.20,
  recovery: 0.38,
});

const CS_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.98, 0.52, 0.12]),
});

const CS_EYE_SOCKETS = makeEyeSockets({
  eyeY: CS_EYE_Y,
  eyeZ: CS_EYE_Z,
  headPivotY: CS_HEAD_PIVOT_Y,
  vs: CS_VS,
  irisHex: '#ff8a1c',
  eyelidHex: '#7d5342',
  nocturnal: true,
});

const CS_SPECIES = Object.freeze({
  clade: 'cinder_obsidian_smith',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'ObsidianForgeMaster',
});

export const CINDER_SMITH_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'smith_molten_obsidian',
    look: Object.freeze({ form: 'molten_obsidian', polity: 'cinder_abyss' }),
    summaryZh: '灰烬黑曜铸师：重型铆钉铁皮锻炉围裙、黄铜隔热额罩、余烬裂纹黑曜肩甲与熔火锻符徽章',
  }),
  Object.freeze({
    id: 'smith_basalt_blueforge',
    look: Object.freeze({ form: 'basalt_blueforge', polity: 'cinder_abyss' }),
    summaryZh: '玄武苍火铁匠：烟灰玄武重皮围裙、古铜隔热额带、星蓝锻炉辉光符纹与余烬肩铠',
  }),
]);

export function buildCinderObsidianSmithVisual(ctx = {}) {
  const isBlue = ctx.look?.form === 'basalt_blueforge';
  const apronLit = isBlue ? paint('fur', 0x3b3e47, { variance: 0.04 }) : CS_PAL.apronLit;
  const apronMid = isBlue ? paint('fur', 0x262930, { variance: 0.04 }) : CS_PAL.apronMid;
  const apronDark = isBlue ? paint('fur', 0x16181c, { variance: 0.05 }) : CS_PAL.apronDark;
  const emCore = isBlue ? 0xe6fbff : CS_PAL.emberCore;
  const emMid = isBlue ? 0x38d2ff : CS_PAL.emberMid;
  const emEdge = isBlue ? 0x0f58b8 : CS_PAL.emberEdge;

  return buildDenizenNpcRig({
    id: CINDER_SMITH_ID,
    voxelSizeMeters: CS_VS,
    ctx,
    motionProfile: CS_MOTION_PROFILE,
    materialKeys: CS_MATS,
    eyeSockets: CS_EYE_SOCKETS,
    speciesTaxonomy: CS_SPECIES,
    sculpt(part) {
      // 1. Torso: towering forge-master chest, heavy riveted dark-iron leather apron, glowing forge rune insignia (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 4, -12], [15, 58, 10], 'fur', ({ box, ellipsoid, superellipsoid, royalSkirt, emissiveGem, rod }) => {
        // Broad dark-iron obsidian cuirass backing
        superellipsoid(0.5, 45.8, -0.2, 9.8, 8.6, 5.8, 2.42, (x, y, z) => (
          z >= 3.2 ? CS_PAL.ironMid(x, y, z) : z <= -3.0 ? CS_PAL.ironDark(x, y, z) : CS_PAL.ironMid(x, y, z)
        ), 'iron');
        superellipsoid(0.5, 35.8, -0.1, 8.4, 5.6, 5.4, 2.38, CS_PAL.ironDark, 'iron');
        // Inset internal neck stem strictly in x in [-1,2], z in [-1,2]
        box(-1, 50, -1, 2, 55, 2, CS_PAL.ironDark, 'iron');
        // Riveted iron gorget collar
        ellipsoid(0.5, 52.8, -0.1, 6.2, 1.5, 5.2, CS_PAL.ironLit, 'iron');

        // Signature heavy RIVETED DARK-IRON LEATHER FORGE APRON bib (front chest z = 5..6)
        box(-6, 32, 5, 7, 51, 6, (x, y, z) => (
          Math.abs(x - 0.5) >= 5.2 || y === 51 ? apronDark(x, y, z) : apronLit(x, y, z)
        ), 'fur');
        // Brass apron rivets flanking edges
        for (const ry of [35, 41, 47]) {
          box(-5, ry, 6, -5, ry, 6, CS_PAL.brassLit, 'brass');
          box(6, ry, 6, 6, ry, 6, CS_PAL.brassLit, 'brass');
        }
        // Heavy riveted leather cross-straps over shoulders
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.5, 50.8, 4.6, 1.3],
              [0.5 + s * 5.2, 52.6, 0.2, 1.3],
              [0.5 + s * 4.2, 48.0, -5.2, 1.3],
            ],
            apronMid,
            'fur',
          );
        }

        // Split leather forge apron skirt with forged iron hem studs (trimmer hwBot = 8.8 so legs feel balanced)
        royalSkirt({
          yTop: 32,
          yBot: 9,
          hwTop: 7.4,
          hwBot: 8.8,
          zFTop: 5.5,
          zFBot: 6.4,
          zBTop: -5.4,
          zBBot: -6.4,
          slitBelow: 20,
          slitHalfW: 1.5,
          pleatAmp: 0.3,
          thick: 2,
          shadeFn: (x, y, z) => (
            y <= 11 || Math.abs(x - 0.5) >= 7.2 ? CS_PAL.ironLit(x, y, z) : z > 0 ? apronLit(x, y, z) : apronMid(x, y, z)
          ),
          mat: (x, y) => (y <= 11 || Math.abs(x - 0.5) >= 7.6 ? 'iron' : 'fur'),
        });

        // Forged back furnace-guard plate with beveled diamond ember vent (solid minZ = -8!)
        box(-7, 36, -8, 8, 50, -5, (x, y, z) => (
          Math.abs(x - 0.5) >= 5.5 ? CS_PAL.ironLit(x, y, z) : CS_PAL.ironDark(x, y, z)
        ), 'iron');
        emissiveGem(-2, 41, -9, 3, 46, -8, { coreHex: emCore, midHex: emMid, edgeHex: emEdge });
        box(-2, 41, -9, -2, 41, -9, CS_PAL.ironDark, 'iron');
        box(3, 41, -9, 3, 41, -9, CS_PAL.ironDark, 'iron');
        box(-2, 46, -9, -2, 46, -9, CS_PAL.ironDark, 'iron');
        box(3, 46, -9, 3, 46, -9, CS_PAL.ironDark, 'iron');
        // Solid waist forge-belt + brass anvil buckle
        box(-9, 31, -6, 10, 34, 7, apronDark, 'fur');
        box(-3, 30, 6, 4, 35, 7, CS_PAL.brassLit, 'brass');
        box(-1, 31, 6, 2, 34, 7, CS_PAL.ironDark, 'iron');

        // Signature GLOWING MOLTEN-FORGE RUNE INSIGNIA shaped as beveled anvil-diamond in brass frame!
        box(-3, 41, 5, 4, 48, 7, CS_PAL.brassDeep, 'brass');
        emissiveGem(-2, 42, 6, 3, 47, 7, { coreHex: emCore, midHex: emMid, edgeHex: emEdge });
        // Chamfered forged brackets shaping diamond rune profile while preserving even 2x2 core for LOD1
        box(-2, 42, 7, -2, 42, 7, CS_PAL.brassDeep, 'brass');
        box(3, 42, 7, 3, 42, 7, CS_PAL.brassDeep, 'brass');
        box(-2, 47, 7, -2, 47, 7, CS_PAL.brassDeep, 'brass');
        box(3, 47, 7, 3, 47, 7, CS_PAL.brassDeep, 'brass');
      });

      // 2. Head: soot-scarred volcanic face, stern jaw stubble, antique brass-rimmed heat-visor browband (4 draws)
      part('head', 'torso', [0, CS_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 71, 10], 'skin_living', ({ box, clearBox, ellipsoid, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, CS_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.2, 0.2, 5.1, 5.2, 4.9, (x, y, z) => {
          // Pale diagonal forge-burn scar crossing right cheek (x >= 2, y in 57..60)
          if (z >= 3.5 && x >= 2 && x <= 4 && Math.abs((y - 58.5) - (x - 3.0)) <= 0.7) {
            return CS_PAL.skinScar(x, y, z);
          }
          return z >= 2.2 ? CS_PAL.skinLit(x, y, z) : CS_PAL.skinShade(x, y, z);
        }, 'skin_living');
        box(-3, 57, 3, 4, 62, 5, CS_PAL.skinLit, 'skin_living');
        // Bold broad forge-master nose & visible stern mouth line (no solid black face-mask!)
        box(0, 58, 6, 1, 59, 6, CS_PAL.skinLit, 'skin_living');
        box(-1, 57, 5, 2, 57, 5, CS_PAL.skinShade, 'skin_living');

        // Scorched soot-black hair, brows (y = CS_EYE_Y + 2) & trimmed jaw-edge stubble framing bronze chin
        box(-3, CS_EYE_Y + 2, 5, -1, CS_EYE_Y + 2, 5, CS_PAL.hairSoot, 'fur');
        box(2, CS_EYE_Y + 2, 5, 4, CS_EYE_Y + 2, 5, CS_PAL.hairSoot, 'fur');
        ellipsoid(0.5, 55.2, 2.2, 4.2, 1.9, 2.4, CS_PAL.hairAsh, 'fur');
        box(-4, 56, 3, -3, 59, 4, CS_PAL.hairSoot, 'fur');
        box(4, 56, 3, 5, 59, 4, CS_PAL.hairSoot, 'fur');
        ellipsoid(0.5, 64.8, -0.8, 5.5, 3.5, 5.4, CS_PAL.hairSoot, 'fur');
        ellipsoid(0.5, 60.4, -3.4, 5.4, 4.4, 3.1, CS_PAL.hairAsh, 'fur');

        // Signature ANTIQUE BRASS-RIMMED HEAT-VISOR BROWBAND raised cleanly above eyes (odd maxY = 69!)
        ellipsoid(0.5, 64.2, 0.2, 5.8, 1.3, 5.6, CS_PAL.brassMid, 'brass');
        // Sleek angled riveted visor forehead guard (tucked tightly, NOT a wide sunhat brim!)
        box(-4, 63, 4, 5, 65, 6, (x, y, z) => (
          y === 65 || Math.abs(x - 0.5) >= 3.5 ? CS_PAL.brassLit(x, y, z) : CS_PAL.brassDeep(x, y, z)
        ), 'brass');
        box(-3, 62, 6, 4, 63, 6, CS_PAL.brassMid, 'brass');
        // Heavy riveted side visor hinges & low crossed skull strap peaking at odd maxY = 69
        box(-6, 63, -2, -5, 66, 2, CS_PAL.brassLit, 'brass');
        box(6, 63, -2, 7, 66, 2, CS_PAL.brassLit, 'brass');
        box(-1, 65, -5, 2, 68, 5, CS_PAL.brassDeep, 'brass');
        box(-1, 68, -2, 2, 69, 2, CS_PAL.brassLit, 'brass');

        clearBox(-4, CS_EYE_Y, 6, 5, CS_EYE_Y + 1, 12);
        symmetricEyes(CS_EYE_Y, CS_EYE_Z, {
          irisHex: isBlue ? 0x38d2ff : 0xff8a1c,
          pupilHex: isBlue ? 0x061938 : 0x2b0a02,
          glintHex: 0xfff8c7,
          scleraHex: 0xf7eee6,
        });
      });

      // 3-4. Massive EMBER-ETCHED OBSIDIAN SHOULDER GUARDS & heavy forged gauntlets (2 draws each: iron, emissive_rune)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -12 : 13;
        const loX = s < 0 ? -22 : 6;
        const hiX = s < 0 ? -5 : 23;
        part(`arm_${side}`, 'torso', [px, 49, 0], [loX, 22, -8], [hiX, 60, 8], 'iron', ({ rod, ellipsoid, superellipsoid, emissiveGem }) => {
          superellipsoid(px + s * 0.8, 48.8, 0.2, 4.6, 4.5, 4.5, 2.48, CS_PAL.ironMid, 'iron');
          rod([[px - s * 2.4, 49.0, 0.0, 3.6], [px + s * 1.4, 47.6, 0.2, 3.3]], CS_PAL.ironDark, 'iron');
          rod(
            [
              [px + s * 2.1, 43.8, 0.4, 3.4],
              [px + s * 3.0, 34.6, 1.4, 3.2],
              [px + s * 3.4, 27.2, 2.6, 3.2],
            ],
            (x, y, z) => (z >= 1.5 ? CS_PAL.ironLit(x, y, z) : CS_PAL.ironDark(x, y, z)),
            'iron',
          );
          ellipsoid(px + s * 3.5, 26.2, 3.2, 2.9, 2.9, 2.8, CS_PAL.ironDark, 'iron');

          // Massive winged obsidian shoulder guard extending evenly to minX = -20 / maxX = 21
          superellipsoid(px + s * 1.8, 52.0, 0.2, 5.4, 3.8, 5.4, 2.42, (x, y, z) => (
            y >= 54 ? CS_PAL.ironLit(x, y, z) : CS_PAL.ironDark(x, y, z)
          ), 'iron');
          rod(
            [
              [px + s * 2.6, 53.0, -0.4, 2.2, 2.4, 3.0],
              [px + s * 5.2, 56.6, -1.4, 1.8, 2.1, 2.4],
              [px + s * 6.8, 58.8, -2.0, 1.3, 1.6, 1.8],
            ],
            CS_PAL.ironLit,
            'iron',
          );
          // Glowing ember-etched fissure rune carved boldly on outer shoulder face
          const ex0 = s < 0 ? px - 6 : px + 5;
          emissiveGem(ex0, 52, -1, ex0 + 1, 55, 2, { coreHex: emCore, midHex: emMid, edgeHex: emEdge });
        });
      }

      // 5-6. Heavy soot-iron volcanic forge boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -5 : 6;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 8], 'iron', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.9],
              [lx + s * 0.2, 15.0, 0.0, 3.6],
              [lx + s * 0.3, 4.0, 0.3, 3.5],
            ],
            (x, y, z) => (y >= 16 ? CS_PAL.ironDark(x, y, z) : z >= 1.5 ? CS_PAL.ironLit(x, y, z) : CS_PAL.ironMid(x, y, z)),
            'iron',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 4, CS_PAL.ironDark, 'iron');
          box(lx - 3, 0, 5, lx + 3, 2, 7, CS_PAL.ironLit, 'iron');
          box(lx - 2, 3, -3, lx + 2, 4, 4, CS_PAL.ironLit, 'iron');
        });
      }
    },
  });
}

export const CINDER_SMITH_ENTRY = buildDenizenEntry({
  id: CINDER_SMITH_ID,
  name: '灰烬黑曜铸师',
  nameEn: 'Cinder Obsidian Smith',
  lore: '火山灰烬前线灰烬深渊阵营的传奇锻炉宗师，面带灼疤，额戴黄铜隔热护罩，重型铆钉铁皮锻炉围裙胸前镌刻炽亮熔火符纹，双肩黑曜石铠甲裂隙间透出余烬微光。',
  biomeId: 'volcanic_ashfall',
  subBiomeId: 'volcanic_ashfall',
  polityId: 'cinder_abyss',
  belt: 'volcanic_frontier',
  settlementType: 'forge_bastion',
  profession: 'obsidian_smith',
  subBiomes: ['volcanic_ashfall', 'cinder_charred_thicket', 'obsidian_altar_camp', 'ash_wastes'],
  climateTags: ['volcanic', 'hot_arid', 'ashfall'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'towering_forge_master',
  role: 'cinder_obsidian_smith',
  voxelSizeMeters: CS_VS,
  bounds: CS_BOUNDS,
  sharedMaterialKeys: CS_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'denizen', 'volcanic', 'obsidian', 'smith', 'forge_master', 'friendly', 'biped', 'cinder_abyss'],
  combatStats: {
    level: 13,
    maxHp: 205,
    ac: 19,
    speed: 8.0,
    abilities: { STR: 19, DEX: 11, CON: 18, INT: 14, WIS: 14, CHA: 13 },
    actions: ['slag_hammer_cleave', 'obsidian_temper'],
    xpReward: 980,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.09, y: -0.60, z: 0.09 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_plate', parentBoneId: 'torso', position: { x: 0, y: 0.36, z: -0.24 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: CS_MOTION_PROFILE,
  eyeProfile: CS_EYE_PROFILE,
  eyeSockets: CS_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#241d1d', eyelidHex: '#7d5342' },
    mouth: { bone: 'head', lipHex: '#804d3c', backingHex: '#24120c' },
    overlays: { eyeGlow01: 0.40, eyeGlowHex: '#ff8a1c' },
  },
  speciesTaxonomy: CS_SPECIES,
  variantMatrix: CINDER_SMITH_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'iron', secondary: 'fur', fixed: 'emissive_rune' },
  buildVisual: buildCinderObsidianSmithVisual,
});

// ============================================================================
// 6. Sunspire Star Astronomer (`amber_canyon_badlands`, `sunspire_sultanate`, vs = 0.025m)
//    Midnight-indigo and gold star-charted desert scholar with crescent-pinned
//    tiered turban, gold astrolabe shoulder collar, trailing embroidered stole,
//    and glowing sapphire star-gem (`emissive_rune`).
//    Materials: ['silk', 'brass', 'fabric', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(3) + head(5) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const SUNSPIRE_ASTRONOMER_ID = 'npc_udk_sunspire_star_astronomer';
const SA_VS = 0.025;
const SA_MATS = Object.freeze(['silk', 'brass', 'fabric', 'emissive_rune', 'skin_living', 'eye_cornea']);
const SA_HEAD_PIVOT_Y = 55;
const SA_EYE_Y = 60;
const SA_EYE_Z = 4;

const SA_PAL = Object.freeze({
  indigoLit: paint('silk', 0x2a3b7d, { variance: 0.04 }),
  indigoMid: paint('silk', 0x1a2554, { variance: 0.04 }),
  indigoDeep: paint('silk', 0x0f1636, { variance: 0.05 }),
  stoleLit: paint('plaster', 0x2f6ba8, { variance: 0.04 }),
  stoleMid: paint('plaster', 0x1f4978, { variance: 0.04 }),
  stoleCream: paint('plaster', 0xe6dac0, { variance: 0.03 }),
  goldLit: paint('metal', 0xfad869, { variance: 0.03 }),
  goldMid: paint('metal', 0xcf9b32, { variance: 0.04 }),
  goldDeep: paint('metal', 0x8a6116, { variance: 0.05 }),
  skinLit: paint('plaster', 0xcf9b70, { variance: 0.03 }),
  skinShade: paint('plaster', 0x9e6f4a, { variance: 0.04 }),
  skinBrow: paint('plaster', 0x2e1f17, { variance: 0.02 }),
  turbanIvory: paint('silk', 0xefe9d8, { variance: 0.03 }),
  turbanShade: paint('silk', 0xc4b89d, { variance: 0.04 }),
  starCore: 0xe6f6ff,
  starMid: 0x3b9eff,
  starEdge: 0x1440b8,
});

const SA_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.425, y: 0, z: -0.325 }),
  max: Object.freeze({ x: 0.425, y: 1.950, z: 0.325 }),
});

const SA_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.84,
  sway: 0.028,
  lateral: 0.015,
  counter: 0.042,
  crestLag: 0.10,
  breathHz: 0.26,
  breath: 0.007,
  curiosity: 0.36,
  windup: 0.34,
  strike: 0.18,
  recovery: 0.36,
});

const SA_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.32,
  moodTint: Object.freeze([0.24, 0.62, 0.98]),
});

const SA_EYE_SOCKETS = makeEyeSockets({
  eyeY: SA_EYE_Y,
  eyeZ: SA_EYE_Z,
  headPivotY: SA_HEAD_PIVOT_Y,
  vs: SA_VS,
  irisHex: '#2a7fff',
  eyelidHex: '#9c6e4b',
  nocturnal: true,
});

const SA_SPECIES = Object.freeze({
  clade: 'human_sunspire_astronomer',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'ObservatoryScholar',
});

export const SUNSPIRE_ASTRONOMER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'astronomer_midnight_sapphire',
    look: Object.freeze({ form: 'midnight_sapphire', polity: 'sunspire_sultanate' }),
    summaryZh: '曜塔观星学者：午夜靛金星图丝袍、黄金星盘披肩环、分层新月缠头巾、蓝宝星芒宝石与刺绣长披帛',
  }),
  Object.freeze({
    id: 'astronomer_ecliptic_teal',
    look: Object.freeze({ form: 'ecliptic_teal', polity: 'sunspire_sultanate' }),
    summaryZh: '黄道青金星官：深青金线星象袍、古铜黄道肩环、海蓝辉光星石与象牙金边长帛',
  }),
]);

// Deliberate clean constellation star coordinates across robe skirt (no random confetti)
const CONSTELLATION_STARS = Object.freeze([
  [-5, 22], [-3, 18], [0, 15], [3, 17], [6, 13],
  [-6, 12], [-2, 10], [4, 24], [6, 20], [-4, 28],
]);

export function buildSunspireStarAstronomerVisual(ctx = {}) {
  const isTeal = ctx.look?.form === 'ecliptic_teal';
  const robeLit = isTeal ? paint('silk', 0x206f7a, { variance: 0.04 }) : SA_PAL.indigoLit;
  const robeMid = isTeal ? paint('silk', 0x154b54, { variance: 0.04 }) : SA_PAL.indigoMid;
  const robeDeep = isTeal ? paint('silk', 0x0b2c33, { variance: 0.05 }) : SA_PAL.indigoDeep;
  const starCore = isTeal ? 0xe8fffa : SA_PAL.starCore;
  const starMid = isTeal ? 0x36e0d2 : SA_PAL.starMid;
  const starEdge = isTeal ? 0x0f8282 : SA_PAL.starEdge;

  return buildDenizenNpcRig({
    id: SUNSPIRE_ASTRONOMER_ID,
    voxelSizeMeters: SA_VS,
    ctx,
    motionProfile: SA_MOTION_PROFILE,
    materialKeys: SA_MATS,
    eyeSockets: SA_EYE_SOCKETS,
    speciesTaxonomy: SA_SPECIES,
    sculpt(part) {
      // 1. Torso: midnight-indigo star-charted silk robes, sculpted gold astrolabe shoulder collar, trailing embroidered stole (3 draws)
      part('torso', 'root', [0, 31, 0], [-14, 2, -14], [15, 58, 12], 'silk', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, discRing, rod }) => {
        // Tailored midnight-indigo celestial scholar bodice
        superellipsoid(0.5, 45.8, 0.2, 8.2, 8.0, 5.2, 2.38, (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          if (z >= 3.8 && ax <= 1.1) return SA_PAL.goldLit(x, y, z);
          return z >= 3.0 ? robeLit(x, y, z) : z <= -2.6 ? robeDeep(x, y, z) : robeMid(x, y, z);
        }, 'silk');
        superellipsoid(0.5, 35.8, 0.0, 7.0, 5.4, 4.8, 2.32, (x, y, z) => (
          z >= 3.8 && Math.abs(x - 0.5) <= 1.0 ? SA_PAL.goldLit(x, y, z) : robeMid(x, y, z)
        ), 'silk');
        // Inset internal neck stem strictly in x in [-1,2], z in [-1,2]
        box(-1, 50, -1, 2, 55, 2, robeDeep, 'silk');

        // Flared midnight-indigo & gold STAR-CHARTED SILK SKIRT (y = 3..32) with crisp visible constellations!
        royalSkirt({
          yTop: 32,
          yBot: 3,
          hwTop: 6.6,
          hwBot: 10.0,
          zFTop: 5.0,
          zFBot: 6.8,
          zBTop: -5.0,
          zBBot: -6.8,
          slitBelow: -10,
          pleatAmp: 0.35,
          thick: 2,
          shadeFn: (x, y, z) => {
            if (y <= 5 || y === 11) return SA_PAL.goldLit(x, y, z);
            // Crisp constellation star nodes gleaming brightly on open center midnight-indigo panel!
            for (const [sx, sy] of CONSTELLATION_STARS) {
              if (Math.abs(x - sx) <= 0.65 && Math.abs(y - sy) <= 0.65) return SA_PAL.goldLit(x, y, z);
            }
            return z > 0 ? robeLit(x, y, z) : robeDeep(x, y, z);
          },
          mat: (_x, y) => (y <= 4 ? 'brass' : 'silk'),
        });

        // Signature SCULPTED GOLD ASTROLABE SHOULDER COLLAR (`brass` concentric rings with midnight-indigo inlay!)
        discRing(0.5, 51, 0.0, 4.4, 10.8, 2, (x, y, z, rn) => (
          rn >= 0.84 ? SA_PAL.goldLit(x, y, z) : SA_PAL.goldMid(x, y, z)
        ), 'brass');
        discRing(0.5, 51, 0.0, 6.7, 9.0, 2, robeDeep, 'silk');
        // Raised equatorial astrolabe pointer arcs around shoulder collar (including front pointer z=10..11 for even span!)
        for (const [px, pz] of [[-10, 0], [11, 0], [-7, 7], [8, 7], [-7, -7], [8, -7], [0, -10], [1, -10]]) {
          box(px, 52, pz, px, 54, pz, SA_PAL.goldLit, 'brass');
        }
        box(0, 51, 9, 1, 53, 11, SA_PAL.goldLit, 'brass');
        // Solid inner ring locking collar cleanly to bodice shoulders & rising subtly to base of neck
        box(-8, 50, -5, 9, 53, 5, SA_PAL.goldDeep, 'brass');
        box(-4, 53, -3, 5, 54, 3, robeLit, 'silk');

        // Signature TRAILING EMBROIDERED CELESTIAL STOLE (narrower side front panels revealing star-chart center!)
        capeSheet(52, 2, -5.4, 7.6, 10.6, (t) => 1.0 + 5.6 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          if (y <= 5 || ax >= 6.8 + 2.4 * t) return SA_PAL.goldLit(x, y, z);
          if (y === 6 || y === 7) return SA_PAL.stoleCream(x, y, z);
          // Gold astrolabe diamond star centered on trailing stole back
          const dy = Math.abs(y - 30);
          if ((dy <= 6 && ax <= 0.8) || (dy <= 0.9 && ax <= 4.5) || (dy + ax <= 4.5 && dy + ax >= 2.8)) {
            return SA_PAL.goldLit(x, y, z);
          }
          return Math.sin((x - 0.5) * 0.6) > 0.25 ? SA_PAL.stoleLit(x, y, z) : SA_PAL.stoleMid(x, y, z);
        }, 'fabric');
        // Solid floor-length anchor hem locking minZ = -14 cleanly (and front hem maxZ = 7 odd -> 0.00% Z drift!)
        box(-10, 2, -14, 11, 5, -10, SA_PAL.stoleMid, 'fabric');
        box(-8, 48, -6, 9, 52, 2, SA_PAL.stoleMid, 'fabric');
        // Twin slender embroidered stole ribbons framing center constellation skirt cleanly
        for (const s of [-1, 1]) {
          const sx0 = s < 0 ? -6 : 5;
          const sx1 = s < 0 ? -4 : 7;
          box(sx0, 14, 5, sx1, 51, 7, (x, y) => (
            y <= 16 ? SA_PAL.stoleCream(x, y, 6) : y % 5 === 0 ? SA_PAL.stoleLit(x, y, 6) : SA_PAL.stoleMid(x, y, 6)
          ), 'fabric');
          rod([[0.5 + s * 5.2, 51.0, 4.8, 1.4], [0.5 + s * 5.4, 51.6, 0.2, 1.4], [0.5 + s * 4.6, 51.0, -4.8, 1.4]], SA_PAL.stoleLit, 'fabric');
        }
        // Solid front hem bar anchoring maxZ = 7 odd cleanly at base for exact 0.00% LOD1 Z drift
        box(-4, 3, 6, 5, 4, 7, SA_PAL.goldLit, 'brass');

        // Ornate brass astrolabe waist belt & dial buckle
        box(-8, 30, -6, 9, 33, 6, SA_PAL.goldDeep, 'brass');
        ellipsoid(0.5, 31.5, 6.4, 2.7, 2.7, 0.9, SA_PAL.goldLit, 'brass');
        box(-1, 30, 6, 2, 33, 7, SA_PAL.stoleLit, 'fabric');
      });

      // 2. Head: desert scholar face (cleanly refined lower face!), crescent-pinned tiered turban & glowing sapphire star-gem (5 draws)
      part('head', 'torso', [0, SA_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 79, 10], 'skin_living', ({ box, clearBox, ellipsoid, superellipsoid, emissiveGem, symmetricEyes }) => {
        // Thicker scholarly neck seated flush into raised indigo/gold collar
        box(-3, 53, -3, 4, 57, 3, SA_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.0, 0.2, 4.9, 5.2, 4.8, (x, y, z) => (
          z >= 2.2 ? SA_PAL.skinLit(x, y, z) : SA_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, SA_PAL.skinLit, 'skin_living');
        box(0, 58, 6, 1, 59, 6, SA_PAL.skinLit, 'skin_living');
        // Cleanly sculpted dark brows & subtle narrow jaw-line chin beard (NOT a heavy black mouth block!)
        box(-3, SA_EYE_Y + 2, 5, -1, SA_EYE_Y + 2, 5, SA_PAL.skinBrow, 'skin_living');
        box(2, SA_EYE_Y + 2, 5, 4, SA_EYE_Y + 2, 5, SA_PAL.skinBrow, 'skin_living');
        box(-1, 57, 5, 2, 57, 5, SA_PAL.skinShade, 'skin_living');
        box(-2, 55, 4, 3, 55, 5, SA_PAL.skinBrow, 'skin_living');
        box(-1, 54, 4, 2, 54, 5, SA_PAL.skinBrow, 'skin_living');

        // Signature TIERED MIDNIGHT-INDIGO & IVORY-GOLD TURBAN rising majestically to odd maxY = 77!
        const turbanTone = (x, y, z) => {
          const pleat = Math.floor((y + Math.abs(x - 0.5) * 0.3) * 0.72) % 2 === 0;
          if (y === 65 || y === 70 || y === 74) return robeLit(x, y, z);
          if (y >= 75) return SA_PAL.turbanIvory(x, y, z);
          return pleat ? SA_PAL.turbanIvory(x, y, z) : (z <= -3 ? robeDeep(x, y, z) : SA_PAL.turbanShade(x, y, z));
        };
        superellipsoid(0.5, 66.8, -0.4, 7.6, 3.6, 7.2, 2.2, turbanTone, 'silk');
        superellipsoid(0.5, 71.8, -0.6, 6.8, 3.6, 6.6, 2.2, turbanTone, 'silk');
        superellipsoid(0.5, 75.4, -0.8, 4.4, 2.4, 4.3, 2.2, turbanTone, 'silk');
        box(-2, 75, -2, 3, 77, 1, robeLit, 'silk');

        // Signature GOLD CRESCENT PIN framing turban brow (`brass`)
        box(-3, 65, 5, 4, 67, 6, SA_PAL.goldLit, 'brass');
        box(-3, 67, 5, -2, 71, 6, SA_PAL.goldLit, 'brass');
        box(3, 67, 5, 4, 71, 6, SA_PAL.goldLit, 'brass');
        box(-2, 71, 5, -1, 72, 6, SA_PAL.goldMid, 'brass');
        box(2, 71, 5, 3, 72, 6, SA_PAL.goldMid, 'brass');
        // Subtle gold spire finial crowning turban peak (maxY = 77 odd!)
        box(0, 76, -1, 1, 77, 0, SA_PAL.goldLit, 'brass');

        // Signature GLOWING SAPPHIRE STAR-GEM nestled inside crescent pin (`emissive_rune`, even-aligned 4x4x2!)
        emissiveGem(-2, 66, 6, 3, 69, 7, { coreHex: starCore, midHex: starMid, edgeHex: starEdge });

        clearBox(-4, SA_EYE_Y, 6, 5, SA_EYE_Y + 1, 12);
        symmetricEyes(SA_EYE_Y, SA_EYE_Z, {
          irisHex: isTeal ? 0x36e0d2 : 0x2a7fff,
          pupilHex: 0x091638,
          glintHex: 0xffffff,
          scleraHex: 0xf7f4eb,
        });
      });

      // 3-4. Star-trimmed midnight-indigo bell sleeves & warm bronze hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 49, 0], [loX, 24, -6], [hiX, 56, 8], 'silk', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.8, 49.0, 0.2, 3.8, 4.1, 3.9, 2.48, robeLit, 'silk');
          rod([[px - s * 1.8, 49.2, 0.0, 3.0], [px + s * 1.3, 47.8, 0.2, 2.8]], robeMid, 'silk');
          rod(
            [
              [px + s * 1.8, 44.0, 0.4, 3.0],
              [px + s * 2.5, 36.2, 1.4, 3.2],
              [px + s * 2.8, 30.8, 2.2, 3.6],
            ],
            (_x, y) => (y <= 32 ? SA_PAL.goldLit : y >= 39 ? robeLit : robeMid),
            'silk',
          );
          ellipsoid(px + s * 3.0, 27.6, 2.9, 2.0, 2.3, 2.1, SA_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Deep-indigo desert court slippers grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 8], 'fabric', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.2],
              [lx + s * 0.2, 15.0, 0.0, 3.0],
              [lx + s * 0.3, 4.0, 0.3, 2.9],
            ],
            SA_PAL.stoleMid,
            'fabric',
          );
          box(lx - 2, 0, -4, lx + 2, 2, 4, SA_PAL.stoleMid, 'fabric');
          box(lx - 2, 0, 5, lx + 2, 2, 6, SA_PAL.stoleCream, 'fabric');
        });
      }
    },
  });
}

export const SUNSPIRE_ASTRONOMER_ENTRY = buildDenizenEntry({
  id: SUNSPIRE_ASTRONOMER_ID,
  name: '曜塔观星学者',
  nameEn: 'Sunspire Star Astronomer',
  lore: '耀日苏丹国琥珀峡谷观星台的学者，身着点缀星图金点的午夜靛蓝丝袍，肩戴黄金星盘披肩环，分层缠头巾前以金新月别针嵌住辉光蓝宝星石，刺绣长帛随沙漠夜风曳动。',
  biomeId: 'amber_canyon_badlands',
  subBiomeId: 'amber_canyon_badlands',
  polityId: 'sunspire_sultanate',
  belt: 'arid_frontier',
  settlementType: 'oasis_observatory',
  profession: 'star_astronomer',
  subBiomes: ['amber_canyon_badlands', 'sunspire_dunes', 'oasis_bazaars', 'observatory_mesas'],
  climateTags: ['arid', 'desert_night', 'clear_sky'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'desert_scholar_npc',
  role: 'sunspire_star_astronomer',
  voxelSizeMeters: SA_VS,
  bounds: SA_BOUNDS,
  sharedMaterialKeys: SA_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'denizen', 'desert', 'scholar', 'astronomer', 'friendly', 'biped', 'sunspire_sultanate'],
  combatStats: {
    level: 10,
    maxHp: 124,
    ac: 15,
    speed: 8.5,
    abilities: { STR: 9, DEX: 13, CON: 12, INT: 19, WIS: 17, CHA: 16 },
    actions: ['starlight_bearing', 'ecliptic_ward'],
    xpReward: 590,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.36, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_stole', parentBoneId: 'torso', position: { x: 0, y: 0.44, z: -0.22 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: SA_MOTION_PROFILE,
  eyeProfile: SA_EYE_PROFILE,
  eyeSockets: SA_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2e1f17', eyelidHex: '#9c6e4b' },
    mouth: { bone: 'head', lipHex: '#8a5d42', backingHex: '#29170f' },
    overlays: { eyeGlow01: 0.30, eyeGlowHex: '#3b9eff' },
  },
  speciesTaxonomy: SA_SPECIES,
  variantMatrix: SUNSPIRE_ASTRONOMER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 16, primary: 'silk', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildSunspireStarAstronomerVisual,
});
