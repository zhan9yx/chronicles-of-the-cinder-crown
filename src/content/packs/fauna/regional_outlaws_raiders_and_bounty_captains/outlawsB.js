/**
 * @file src/content/packs/fauna/regional_outlaws_raiders_and_bounty_captains/outlawsB.js
 * Three articulated regional outlaw captains and bounty targets (vs = 0.024m..0.026m):
 *   4. `npc_out_greyharbor_blacksail_quartermaster` (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`, rarityTier 3, vs = 0.025m)
 *   5. `npc_out_silverwoods_poacher_stalker` (`whispering_forest`, `concord_emerald_bough`, rarityTier 2, vs = 0.024m)
 *   6. `npc_out_cinder_ash_marauder_pyro` (`volcanic_ashfall`, `cinder_abyss`, rarityTier 4, vs = 0.026m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildOutlawEntry,
  buildOutlawNpcRig,
  hash3,
  makeEyeSockets,
} from './outlawRigKit.js';

// ============================================================================
// 4. Greyharbor Black-Sail Quartermaster (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`, vs = 0.025m)
//    Salt-weathered tricorn corsair quartermaster in navy-charcoal frock coat,
//    crimson waist sash, brass-buckled leather baldric, and glowing emerald
//    sea-glass amulet (`emissive_rune`).
//    Materials: ['fabric', 'fur', 'brass', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const BLACKSAIL_QUARTERMASTER_ID = 'npc_out_greyharbor_blacksail_quartermaster';
const BQ_VS = 0.025;
const BQ_MATS = Object.freeze(['fabric', 'fur', 'brass', 'emissive_rune', 'skin_living', 'eye_cornea']);
const BQ_HEAD_PIVOT_Y = 55;
const BQ_EYE_Y = 60;
const BQ_EYE_Z = 4;

const BQ_PAL = Object.freeze({
  navyLit: paint('plaster', 0x385270, { variance: 0.04 }),
  navyMid: paint('plaster', 0x25384f, { variance: 0.04 }),
  navyDeep: paint('plaster', 0x162233, { variance: 0.05 }),
  sashLit: paint('silk', 0xc22b38, { variance: 0.04 }),
  sashMid: paint('silk', 0x8a1a24, { variance: 0.04 }),
  saltEdge: paint('plaster', 0x7c8fa3, { variance: 0.04 }),
  leatherLit: paint('fur', 0x664024, { variance: 0.04 }),
  leatherMid: paint('fur', 0x422816, { variance: 0.04 }),
  leatherDark: paint('fur', 0x24160c, { variance: 0.05 }),
  tricornLit: paint('fur', 0x36333d, { variance: 0.04 }),
  tricornDark: paint('fur', 0x1c1a21, { variance: 0.04 }),
  beardLit: paint('fur', 0x57524f, { variance: 0.04 }),
  beardDark: paint('fur', 0x2e2926, { variance: 0.04 }),
  brassLit: paint('metal', 0xf2c852, { variance: 0.03 }),
  brassMid: paint('metal', 0xbd8d2a, { variance: 0.04 }),
  brassDeep: paint('metal', 0x7a5514, { variance: 0.05 }),
  skinLit: paint('plaster', 0xcf9b7c, { variance: 0.03 }),
  skinShade: paint('plaster', 0xa17155, { variance: 0.04 }),
  seaCore: 0xe6fff6,
  seaMid: 0x2ce69b,
  seaEdge: 0x0b7a57,
});

const BQ_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.225 }),
  max: Object.freeze({ x: 0.375, y: 1.800, z: 0.225 }),
});

const BQ_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.86,
  sway: 0.040,
  lateral: 0.022,
  counter: 0.040,
  crestLag: 0.12,
  breathHz: 0.25,
  breath: 0.009,
  curiosity: 0.24,
  windup: 0.32,
  strike: 0.16,
  recovery: 0.34,
});

const BQ_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.30,
  moodTint: Object.freeze([0.22, 0.90, 0.64]),
});

const BQ_EYE_SOCKETS = makeEyeSockets({
  eyeY: BQ_EYE_Y,
  eyeZ: BQ_EYE_Z,
  headPivotY: BQ_HEAD_PIVOT_Y,
  vs: BQ_VS,
  irisHex: '#28d48c',
  eyelidHex: '#94654a',
  nocturnal: true,
});

const BQ_SPECIES = Object.freeze({
  clade: 'human_blacksail_quartermaster',
  archetype: 'outlaw_bounty_npc',
  intelligenceTier: 'High',
  dignityTier: 'CorsairQuartermaster',
});

export const BLACKSAIL_QUARTERMASTER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'quartermaster_blacksail_navy',
    look: Object.freeze({ form: 'blacksail_navy', polity: 'kingdom_greyharbor_south' }),
    summaryZh: '黑帆盐雾大副：金边三角帽、海盐风化海军大衣、绯红腰带、铜扣斜挎皮带与翡翠海琉璃护符',
  }),
  Object.freeze({
    id: 'quartermaster_storm_slate',
    look: Object.freeze({ form: 'storm_slate', polity: 'kingdom_greyharbor_south' }),
    summaryZh: '岚灰礁盗大副：暴岚石板灰礼服大衣、赭红腰绸、古铜扣饰与海蓝琉璃护符',
  }),
]);

export function buildGreyharborBlacksailQuartermasterVisual(ctx = {}) {
  const isStorm = ctx.look?.form === 'storm_slate';
  const coatLit = isStorm ? paint('plaster', 0x454f59, { variance: 0.04 }) : BQ_PAL.navyLit;
  const coatMid = isStorm ? paint('plaster', 0x2f363d, { variance: 0.04 }) : BQ_PAL.navyMid;
  const coatDeep = isStorm ? paint('plaster', 0x1d2226, { variance: 0.05 }) : BQ_PAL.navyDeep;
  const sashLit = isStorm ? paint('silk', 0xc26c2b, { variance: 0.04 }) : BQ_PAL.sashLit;
  const sashMid = isStorm ? paint('silk', 0x8a481a, { variance: 0.04 }) : BQ_PAL.sashMid;
  const gemCore = isStorm ? 0xe6fbff : BQ_PAL.seaCore;
  const gemMid = isStorm ? 0x35d6f2 : BQ_PAL.seaMid;
  const gemEdge = isStorm ? 0x116b8a : BQ_PAL.seaEdge;

  return buildOutlawNpcRig({
    id: BLACKSAIL_QUARTERMASTER_ID,
    voxelSizeMeters: BQ_VS,
    ctx,
    motionProfile: BQ_MOTION_PROFILE,
    materialKeys: BQ_MATS,
    eyeSockets: BQ_EYE_SOCKETS,
    speciesTaxonomy: BQ_SPECIES,
    sculpt(part) {
      // 1. Torso: navy-charcoal frock coat, crimson sash, brass-buckled leather baldric, emerald sea-glass amulet (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 10, -10], [15, 56, 10], 'fabric', ({ box, superellipsoid, capeSheet, royalSkirt, diagonalStrap, emissiveGem }) => {
        // Broad salt-weathered frock coat chest & double-breasted buttons
        superellipsoid(0.5, 45.2, 0.2, 8.6, 8.8, 5.4, 2.45, (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          if (z >= 3.2 && ax <= 2.1 && y >= 40) return BQ_PAL.saltEdge(x, y, z);
          if (z >= 2.8) return coatLit(x, y, z);
          return z <= -2.5 ? coatDeep(x, y, z) : coatMid(x, y, z);
        }, 'fabric');
        superellipsoid(0.5, 35.6, 0.1, 7.2, 5.6, 4.9, 2.38, coatMid, 'fabric');
        for (const by of [35, 39, 43]) {
          box(-2, by, 5, -1, by, 5, BQ_PAL.brassLit, 'brass');
          box(2, by, 5, 3, by, 5, BQ_PAL.brassLit, 'brass');
        }
        box(-1, 50, -1, 2, 55, 2, coatDeep, 'fabric');
        // High gold-laced naval collar
        box(-6, 51, -5, 7, 54, 4, (x, y, z) => (
          y === 54 ? BQ_PAL.brassLit(x, y, z) : coatDeep(x, y, z)
        ), 'fabric');

        // Split-tail corsair frock coat skirt with gold-trimmed turnbacks (y = 12..32)
        royalSkirt({
          yTop: 32,
          yBot: 12,
          hwTop: 6.8,
          hwBot: 9.2,
          zFTop: 4.9,
          zFBot: 6.6,
          zBTop: -4.9,
          zBBot: -6.6,
          slitBelow: 28,
          slitHalfW: 2.2,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z, _t, face) => {
            const ax = Math.abs(x - 0.5);
            if (y <= 14) return hash3(x, y, z, 29) > 0.5 ? BQ_PAL.saltEdge(x, y, z) : BQ_PAL.brassMid(x, y, z);
            if (face === 'front' && ax >= 2.1 && ax <= 3.1 && y <= 28) return BQ_PAL.brassLit(x, y, z);
            if (face === 'side') return y <= 14 ? BQ_PAL.brassMid(x, y, z) : coatDeep(x, y, z);
            return z > 0 ? coatLit(x, y, z) : coatDeep(x, y, z);
          },
          mat: (x, y, _z, _t, face) => {
            const ax = Math.abs(x - 0.5);
            if (face === 'front' && ax >= 2.1 && ax <= 3.1 && y <= 28) return 'brass';
            return 'fabric';
          },
        });
        // Graceful split swallowtail frock coat panels tapering cleanly to minZ = -10 even (no blocky box!)
        for (const s of [-1, 1]) {
          const xBase = s < 0 ? -5.0 : 6.0;
          capeSheet(29, 10, -5.8, 3.0, 3.6, (t) => 0.4 + 3.0 * t, 2, (x, y, z) => (
            y <= 11 ? BQ_PAL.saltEdge(x, y, z) : Math.abs(x - xBase) >= 2.5 ? BQ_PAL.brassMid(x, y, z) : coatDeep(x, y, z)
          ), 'fabric', xBase, (t) => s * 0.6 * t);
        }
        box(-7, 10, -10, -4, 12, -8, BQ_PAL.saltEdge, 'fabric');
        box(5, 10, -10, 8, 12, -8, BQ_PAL.saltEdge, 'fabric');
        box(-3, 21, -2, 4, 29, 3, BQ_PAL.leatherDark, 'fur');

        // Vibrant crimson waist sash knotted at left hip with hanging pleated tails
        for (let y = 28; y <= 33; y += 1) {
          box(-8, y, -5, 9, y, 6, (x, y2, z) => (
            y2 % 2 === 0 ? sashLit(x, y2, z) : sashMid(x, y2, z)
          ), 'fabric');
        }
        box(-7, 17, 5, -4, 28, 6, (x, y, z) => (
          y <= 18 ? BQ_PAL.brassLit(x, y, z) : sashLit(x, y, z)
        ), 'fabric');

        // Thick diagonal brass-buckled leather baldric strap across chest & back
        const frontZ = (_t, x) => 5.4 - Math.abs(x - 0.5) * 0.14;
        diagonalStrap(-7.4, 51.0, 7.2, 31.0, frontZ, 1.4, BQ_PAL.leatherLit, 'fur');
        // Heavy brass baldric buckle plate centered on right-lower chest
        box(1, 36, 5, 4, 39, 6, BQ_PAL.brassLit, 'brass');
        box(2, 37, 6, 3, 38, 6, BQ_PAL.leatherDark, 'fur');

        // Emerald sea-glass amulet (`emissive_rune`) in brass bezel gleaming on chest (maxZ = 7 odd!)
        box(-2, 42, 4, 3, 47, 6, BQ_PAL.brassLit, 'brass');
        box(-3, 43, 4, 4, 46, 6, BQ_PAL.brassMid, 'brass');
        emissiveGem(-1, 43, 6, 2, 46, 7, { coreHex: gemCore, midHex: gemMid, edgeHex: gemEdge });
        // Anchor sash knot to odd maxZ = 7
        box(-6, 28, 6, -4, 31, 7, sashLit, 'fabric');
      });

      // 2. Head: braided salt-streaked beard, sculpted gold-braided tricorn hat (4 draws)
      part('head', 'torso', [0, BQ_HEAD_PIVOT_Y, 0], [-10, 52, -10], [11, 73, 10], 'skin_living', ({ box, clearBox, ellipsoid, discRing, symmetricEyes }) => {
        box(-2, 54, -2, 3, 58, 3, BQ_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 61.2, 0.2, 4.8, 5.2, 4.7, (x, y, z) => (
          z >= 2.2 ? BQ_PAL.skinLit(x, y, z) : BQ_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, BQ_PAL.skinLit, 'skin_living');

        // Salt-streaked braided corsair beard cleanly below eyeY = 60
        box(-4, 54, 2, 5, 58, 5, (x, y, z) => (
          hash3(x, y, z, 37) > 0.65 ? BQ_PAL.beardLit(x, y, z) : BQ_PAL.beardDark(x, y, z)
        ), 'fur');
        // Twin braided beard tips with brass beads
        box(-2, 52, 4, -1, 54, 5, BQ_PAL.beardDark, 'fur');
        box(2, 52, 4, 3, 54, 5, BQ_PAL.beardDark, 'fur');
        box(-2, 53, 5, -1, 53, 5, BQ_PAL.brassLit, 'brass');
        box(2, 53, 5, 3, 53, 5, BQ_PAL.brassLit, 'brass');
        box(-5, 56, -5, 6, 62, -2, BQ_PAL.beardDark, 'fur');
        box(-3, BQ_EYE_Y + 2, 5, -1, BQ_EYE_Y + 2, 5, BQ_PAL.beardLit, 'fur');
        box(2, BQ_EYE_Y + 2, 5, 4, BQ_EYE_Y + 2, 5, BQ_PAL.beardLit, 'fur');

        // Iconic sculpted three-cornered tricorn hat (maxZ = 7 odd for 0.00% drift!)
        discRing(0.5, 63, -0.5, 3.2, 8.6, 2, (x, y, z, r) => (
          r > 0.86 ? BQ_PAL.brassMid(x, y, z) : r > 0.72 ? BQ_PAL.tricornLit(x, y, z) : BQ_PAL.tricornDark(x, y, z)
        ), 'fur', (r, ang) => {
          const tri = Math.cos(3 * (ang - Math.PI * 0.5));
          return Math.max(0, tri * 0.5 + 0.5) * 2.2 * (r / 8.6);
        }, 1.04, 0.90);
        // Inner dome crown
        ellipsoid(0.5, 65.8, -0.5, 5.4, 3.1, 5.0, BQ_PAL.tricornDark, 'fur');
        // Raised charcoal triangular front brim peak with sleek thin gold piping (no chunky fork bars!)
        box(-4, 65, 5, 5, 68, 6, BQ_PAL.tricornDark, 'fur');
        box(-3, 68, 5, 4, 70, 6, BQ_PAL.tricornDark, 'fur');
        box(-1, 70, 5, 2, 71, 6, BQ_PAL.tricornLit, 'fur');
        // Continuous thin gold trim along upper slanted peak edges
        box(-4, 65, 6, -4, 67, 7, BQ_PAL.brassLit, 'brass');
        box(5, 65, 6, 5, 67, 7, BQ_PAL.brassLit, 'brass');
        box(-3, 68, 6, -2, 69, 7, BQ_PAL.brassLit, 'brass');
        box(3, 68, 6, 4, 69, 7, BQ_PAL.brassLit, 'brass');
        box(-1, 70, 6, 2, 71, 7, BQ_PAL.brassLit, 'brass');
        // Compact round brass rosette cockade on right tricorn wing
        box(5, 66, 1, 6, 68, 3, BQ_PAL.brassLit, 'brass');
        // Swept dark rear tricorn flap locking odd maxY = 71 cleanly
        box(-7, 65, -6, 8, 69, -4, BQ_PAL.tricornDark, 'fur');
        box(-6, 69, -6, 7, 71, -4, BQ_PAL.tricornLit, 'fur');
        box(-5, 69, -6, 6, 69, -6, BQ_PAL.brassLit, 'brass');

        clearBox(-4, BQ_EYE_Y, 6, 5, BQ_EYE_Y + 1, 12);
        symmetricEyes(BQ_EYE_Y, BQ_EYE_Z, {
          irisHex: isStorm ? 0x35d6f2 : 0x28d48c,
          pupilHex: 0x091a14,
          glintHex: 0xffffff,
          scleraHex: 0xf2eee9,
        });
      });

      // 3-4. Navy frock sleeves with crimson turned-back cuffs & weathered hands (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -14 : 5;
        const hiX = s < 0 ? -4 : 15;
        part(`arm_${side}`, 'torso', [px, 49, 0], [loX, 22, -6], [hiX, 55, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.8, 48.6, 0.2, 3.8, 3.8, 3.8, 2.4, coatLit, 'fabric');
          rod([[px - s * 1.6, 48.8, 0.0, 3.0], [px + s * 1.2, 47.2, 0.2, 2.8]], coatMid, 'fabric');
          rod(
            [
              [px + s * 1.6, 43.8, 0.3, 2.8],
              [px + s * 2.4, 35.8, 1.3, 2.9],
              [px + s * 2.7, 30.8, 2.2, 3.0],
            ],
            (x, y, z) => (y <= 32 ? sashLit(x, y, z) : z >= 1.2 ? coatLit(x, y, z) : coatDeep(x, y, z)),
            'fabric',
          );
          ellipsoid(px + s * 2.8, 30.2, 2.4, 3.1, 2.2, 3.1, sashMid, 'fabric');
          ellipsoid(px + s * 2.9, 26.0, 3.0, 2.1, 2.4, 2.2, BQ_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Salt-weathered cuffed sea boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 8], 'fur', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.3],
              [lx + s * 0.2, 16.0, 0.0, 3.0],
              [lx + s * 0.3, 4.0, 0.3, 2.9],
            ],
            (x, y, z) => (y >= 16 && y <= 19 ? BQ_PAL.leatherLit(x, y, z) : BQ_PAL.leatherDark(x, y, z)),
            'fur',
          );
          box(lx - 3, 17, -3, lx + 3, 20, 3, BQ_PAL.leatherMid, 'fur');
          box(lx - 2, 0, -4, lx + 2, 2, 4, BQ_PAL.leatherDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 7, BQ_PAL.leatherLit, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 3, BQ_PAL.leatherMid, 'fur');
        });
      }
    },
  });
}

export const BLACKSAIL_QUARTERMASTER_ENTRY = buildOutlawEntry({
  id: BLACKSAIL_QUARTERMASTER_ID,
  name: '黑帆盐雾大副',
  nameEn: 'Greyharbor Black-Sail Quartermaster',
  lore: '控制灰港南岸走私码头的黑帆老手，金边三角帽下海盐斑白编须迎风飘动，深海军大衣斜挎铜扣革带与绯红腰带，胸前翡翠海琉璃护符泛出幽暗潮光。',
  biomeId: 'coastal_saltmarsh_harbor',
  subBiomeId: 'coastal_saltmarsh_harbor',
  polityId: 'kingdom_greyharbor_south',
  belt: 'coastal_frontier',
  bountyArchetype: 'corsair_quartermaster',
  campRole: 'smuggler_dock_enforcer',
  subBiomes: ['coastal_saltmarsh_harbor', 'mist_marsh', 'greyharbor_quays', 'smuggler_coves'],
  climateTags: ['coastal', 'salt_mist', 'maritime'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'outlaw_corsair_quartermaster',
  voxelSizeMeters: BQ_VS,
  bounds: BQ_BOUNDS,
  sharedMaterialKeys: BQ_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'outlaw', 'bounty', 'pirate', 'coastal', 'hostile', 'biped', 'kingdom_greyharbor_south'],
  combatStats: {
    level: 10,
    maxHp: 162,
    ac: 15,
    speed: 8.8,
    abilities: { STR: 15, DEX: 14, CON: 16, INT: 13, WIS: 14, CHA: 15 },
    actions: ['boarding_cutlass', 'grappling_snare'],
    xpReward: 620,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.30, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.42, z: -0.22 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: BQ_MOTION_PROFILE,
  eyeProfile: BQ_EYE_PROFILE,
  eyeSockets: BQ_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2e2926', eyelidHex: '#94654a' },
    mouth: { bone: 'head', lipHex: '#825641', backingHex: '#1f1210' },
    overlays: { eyeGlow01: 0.28, eyeGlowHex: '#28d48c' },
  },
  speciesTaxonomy: BQ_SPECIES,
  variantMatrix: BLACKSAIL_QUARTERMASTER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildGreyharborBlacksailQuartermasterVisual,
});

// ============================================================================
// 5. Silverwoods Poacher Stalker (`whispering_forest`, `concord_emerald_bough`, vs = 0.024m)
//    Hooded dark-moss woodland poacher tracker in stitched leather brigandine,
//    wolf-pelt mantle, slung quiver strap, and glowing amber snare-lantern belt
//    charm (`emissive_rune`).
//    Materials: ['fabric', 'fur', 'timber', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const POACHER_STALKER_ID = 'npc_out_silverwoods_poacher_stalker';
const PS_VS = 0.024;
const PS_MATS = Object.freeze(['fabric', 'fur', 'timber', 'emissive_rune', 'skin_living', 'eye_cornea']);
const PS_HEAD_PIVOT_Y = 53;
const PS_EYE_Y = 58;
const PS_EYE_Z = 4;

const PS_PAL = Object.freeze({
  mossLit: paint('plaster', 0x3b5239, { variance: 0.04 }),
  mossMid: paint('plaster', 0x263826, { variance: 0.04 }),
  mossDeep: paint('plaster', 0x162417, { variance: 0.05 }),
  brigLit: paint('fur', 0x6b472b, { variance: 0.04 }),
  brigMid: paint('fur', 0x4a2f1c, { variance: 0.04 }),
  brigDark: paint('fur', 0x2c1b10, { variance: 0.05 }),
  wolfLit: paint('fur', 0xb8bdc2, { variance: 0.05 }),
  wolfMid: paint('fur', 0x73787d, { variance: 0.05 }),
  wolfDeep: paint('fur', 0x3f4347, { variance: 0.05 }),
  woodLit: paint('timber', 0x8c6239, { variance: 0.04 }),
  woodDark: paint('timber', 0x4d331b, { variance: 0.05 }),
  fletchLit: paint('plaster', 0xe8e0d0, { variance: 0.03 }),
  fletchTip: paint('plaster', 0x99342c, { variance: 0.04 }),
  skinLit: paint('plaster', 0xcfa082, { variance: 0.03 }),
  skinShade: paint('plaster', 0x9e7459, { variance: 0.04 }),
  lampCore: 0xfff8cf,
  lampMid: 0xffb32b,
  lampEdge: 0xb85e0a,
});

const PS_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.360, y: 0, z: -0.240 }),
  max: Object.freeze({ x: 0.360, y: 1.680, z: 0.240 }),
});

const PS_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Medium',
  idle: 'guard',
  strideHz: 0.98,
  sway: 0.026,
  lateral: 0.014,
  counter: 0.054,
  crestLag: 0.08,
  breathHz: 0.30,
  breath: 0.007,
  curiosity: 0.36,
  windup: 0.26,
  strike: 0.14,
  recovery: 0.28,
});

const PS_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.32,
  moodTint: Object.freeze([0.96, 0.72, 0.20]),
});

const PS_EYE_SOCKETS = makeEyeSockets({
  eyeY: PS_EYE_Y,
  eyeZ: PS_EYE_Z,
  headPivotY: PS_HEAD_PIVOT_Y,
  vs: PS_VS,
  irisHex: '#ebb126',
  eyelidHex: '#8f664d',
  nocturnal: true,
});

const PS_SPECIES = Object.freeze({
  clade: 'human_poacher_stalker',
  archetype: 'outlaw_bounty_npc',
  intelligenceTier: 'Medium',
  dignityTier: 'WoodlandPoacher',
});

export const POACHER_STALKER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'poacher_dark_moss_wolf',
    look: Object.freeze({ form: 'dark_moss_wolf', polity: 'concord_emerald_bough' }),
    summaryZh: '银林潜猎盗猎者：暗苔兜帽与围脖、狼皮披肩、缝合皮甲胸衣、木制箭筒斜带与琥珀陷阱提灯腰坠',
  }),
  Object.freeze({
    id: 'poacher_autumn_briar',
    look: Object.freeze({ form: 'autumn_briar', polity: 'concord_emerald_bough' }),
    summaryZh: '秋棘追踪者：枯褐荆棘兜帽披风、赤狐毛裘领肩、栎木箭筒与赤铜陷阱灯坠',
  }),
]);

export function buildSilverwoodsPoacherStalkerVisual(ctx = {}) {
  const isBriar = ctx.look?.form === 'autumn_briar';
  const mossLit = isBriar ? paint('plaster', 0x6b4b32, { variance: 0.04 }) : PS_PAL.mossLit;
  const mossMid = isBriar ? paint('plaster', 0x4a311f, { variance: 0.04 }) : PS_PAL.mossMid;
  const mossDeep = isBriar ? paint('plaster', 0x2e1e13, { variance: 0.05 }) : PS_PAL.mossDeep;
  const wolfLit = isBriar ? paint('fur', 0xd99b62, { variance: 0.05 }) : PS_PAL.wolfLit;
  const wolfMid = isBriar ? paint('fur', 0xa66332, { variance: 0.05 }) : PS_PAL.wolfMid;
  const wolfDeep = isBriar ? paint('fur', 0x693718, { variance: 0.05 }) : PS_PAL.wolfDeep;
  const gemCore = isBriar ? 0xffefd6 : PS_PAL.lampCore;
  const gemMid = isBriar ? 0xff6e2b : PS_PAL.lampMid;
  const gemEdge = isBriar ? 0x9e2908 : PS_PAL.lampEdge;

  return buildOutlawNpcRig({
    id: POACHER_STALKER_ID,
    voxelSizeMeters: PS_VS,
    ctx,
    motionProfile: PS_MOTION_PROFILE,
    materialKeys: PS_MATS,
    eyeSockets: PS_EYE_SOCKETS,
    speciesTaxonomy: PS_SPECIES,
    sculpt(part) {
      // 1. Torso: stitched brigandine, wolf-pelt mantle, diagonal quiver strap, wooden quiver, snare-lantern charm (4 draws)
      part('torso', 'root', [0, 30, 0], [-14, 12, -12], [15, 54, 10], 'fur', ({ box, superellipsoid, capeSheet, royalSkirt, diagonalStrap, emissiveGem, rod }) => {
        // Lean stitched leather brigandine with moss tunic sides
        superellipsoid(0.5, 43.2, 0.2, 7.6, 8.2, 4.9, 2.35, (x, y, z) => {
          const stitch = (Math.floor(x) % 3 === 0 || Math.floor(y) % 4 === 0) && z >= 3.2;
          if (stitch) return PS_PAL.brigDark(x, y, z);
          return z >= 3.0 ? PS_PAL.brigLit(x, y, z) : z <= -2.4 ? PS_PAL.brigDark(x, y, z) : PS_PAL.brigMid(x, y, z);
        }, 'fur');
        superellipsoid(0.5, 34.4, 0.1, 6.4, 5.2, 4.4, 2.28, mossMid, 'fabric');
        box(-1, 48, -1, 2, 53, 2, mossDeep, 'fabric');

        // Coherent wolf-pelt mantle draped across shoulders & upper back (directional streaks, zero speckles!)
        box(-9, 45, -6, 10, 51, 4, (x, y, z) => {
          const streak = Math.sin((x - 0.5) * 0.9 + (y - 45) * 0.35);
          if (y >= 49 || (y >= 47 && streak > 0.35)) return wolfLit(x, y, z);
          return streak < -0.4 || y === 45 ? wolfDeep(x, y, z) : wolfMid(x, y, z);
        }, 'fur');
        // Dark-moss short hunting cape flaring behind to minZ = -12 even
        capeSheet(48, 12, -4.8, 8.4, 10.6, (t) => 0.8 + 5.2 * t, 2, (x, y, z, t) => {
          if (y <= 15) return Math.sin((x - 0.5) * 0.8) > 0 ? mossDeep(x, y, z) : mossMid(x, y, z);
          return Math.sin((x - 0.5) * 0.65) > 0.2 || t < 0.25 ? mossLit(x, y, z) : mossMid(x, y, z);
        }, 'fabric');
        box(-9, 12, -12, 10, 14, -9, mossDeep, 'fabric');

        // Diagonal leather quiver sling strap across front & back
        const frontZ = (_t, x) => 5.1 - Math.abs(x - 0.5) * 0.14;
        diagonalStrap(6.8, 49.5, -5.8, 30.8, frontZ, 1.2, PS_PAL.brigLit, 'fur');
        // Carved oak back quiver protruding visibly over right shoulder
        rod(
          [
            [-4.2, 34.0, -5.8, 2.1],
            [2.4, 44.0, -6.2, 2.4],
            [7.4, 51.0, -6.2, 2.5],
          ],
          (x, y, z) => (y >= 49 ? PS_PAL.woodLit(x, y, z) : PS_PAL.woodDark(x, y, z)),
          'timber',
        );
        // Three arrow shafts & vivid red/ivory fletching rising clearly above right shoulder
        for (const [ax, ay] of [[6, 53], [8, 53], [9, 52]]) {
          box(ax, 50, -7, ax + 1, ay, -5, (px, py, pz) => (
            py >= ay - 1 ? PS_PAL.fletchTip(px, py, pz) : PS_PAL.fletchLit(px, py, pz)
          ), 'fabric');
        }

        // Layered dark-moss forest ranger tunic skirt with stitched leather hem
        royalSkirt({
          yTop: 31,
          yBot: 16,
          hwTop: 6.2,
          hwBot: 8.6,
          zFTop: 4.5,
          zFBot: 6.0,
          zBTop: -4.5,
          zBBot: -6.0,
          slitBelow: 24,
          slitHalfW: 1.8,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z) => (
            y <= 18 ? PS_PAL.brigMid(x, y, z) : z > 0 ? mossLit(x, y, z) : mossDeep(x, y, z)
          ),
          mat: (_x, y) => (y <= 18 ? 'fur' : 'fabric'),
        });
        box(-3, 21, -2, 4, 28, 3, mossDeep, 'fabric');

        // Stitched leather utility belt + wooden toggle buckle
        box(-7, 28, -5, 8, 31, 6, PS_PAL.brigDark, 'fur');
        box(2, 28, 5, 5, 31, 6, PS_PAL.woodLit, 'timber');
        // Glowing amber snare-lantern belt charm (`emissive_rune`) mounted left-front inside timber cage (maxZ = 7 odd!)
        box(-3, 25, 5, 2, 31, 6, PS_PAL.woodDark, 'timber');
        emissiveGem(-2, 26, 6, 1, 29, 7, { coreHex: gemCore, midHex: gemMid, edgeHex: gemEdge });
        // Upper chest strap toggle anchoring maxZ = 7 odd cleanly
        box(-2, 42, 6, 1, 45, 7, PS_PAL.woodLit, 'timber');
      });

      // 2. Head: deep hooded dark-moss cowl, wolf-fur hood rim, lower face snood, amber eyes (4 draws)
      part('head', 'torso', [0, PS_HEAD_PIVOT_Y, 0], [-8, 50, -10], [9, 71, 8], 'skin_living', ({ box, clearBox, ellipsoid, symmetricEyes }) => {
        box(-2, 52, -2, 3, 56, 3, PS_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 59.2, 0.2, 4.5, 4.9, 4.4, (x, y, z) => (
          z >= 2.2 ? PS_PAL.skinLit(x, y, z) : PS_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 55, 3, 4, 60, 5, PS_PAL.skinLit, 'skin_living');

        // Dark-moss lower face snood scarf cleanly below eyeY = 58
        box(-4, 53, 2, 5, 57, 5, mossMid, 'fabric');
        box(-3, 54, 5, 4, 57, 6, (x, y, z) => (
          y === 57 ? mossLit(x, y, z) : mossDeep(x, y, z)
        ), 'fabric');
        box(-3, PS_EYE_Y + 2, 5, -1, PS_EYE_Y + 2, 5, wolfDeep, 'fur');
        box(2, PS_EYE_Y + 2, 5, 4, PS_EYE_Y + 2, 5, wolfDeep, 'fur');

        // Pointed drooping forest-ranger cowl hood angling smoothly backward to odd maxY = 69!
        ellipsoid(0.5, 62.6, -1.0, 5.7, 5.2, 5.6, (x, y, z) => (
          z >= 2.0 ? mossLit(x, y, z) : z <= -3.0 ? mossDeep(x, y, z) : mossMid(x, y, z)
        ), 'fabric');
        box(-4, 65, -6, 5, 67, 2, mossMid, 'fabric');
        box(-3, 67, -8, 4, 68, -2, mossLit, 'fabric');
        box(-2, 68, -9, 3, 69, -4, mossDeep, 'fabric');
        // Side hood cowl frames flanking face cleanly outside eyes
        for (const s of [-1, 1]) {
          const sx = s < 0 ? -5 : 5;
          box(sx, 53, -3, sx + (s < 0 ? 1 : 0), 63, 4, mossMid, 'fabric');
          box(sx, 54, 4, sx + (s < 0 ? 1 : 0), 61, 5, wolfLit, 'fur');
        }
        // Tapered wolf-fur brow rim curving gently over forehead (zero boxy flat shelf!)
        box(-4, 62, 4, 5, 63, 6, wolfLit, 'fur');
        box(-3, 63, 6, 4, 64, 7, mossLit, 'fabric');
        // Rear hood cloak overlap
        box(-5, 53, -6, 6, 61, -3, mossDeep, 'fabric');

        clearBox(-4, PS_EYE_Y, 6, 5, PS_EYE_Y + 1, 12);
        symmetricEyes(PS_EYE_Y, PS_EYE_Z, {
          irisHex: isBriar ? 0xff702b : 0xebb126,
          pupilHex: 0x1a0e05,
          glintHex: 0xffffff,
          scleraHex: 0xf4efe8,
        });
      });

      // 3-4. Stitched leather archer sleeves/bracers & tracker hands (2 draws each, locked x in [-14, 15] -> 0.00% drift!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -14 : 5;
        const hiX = s < 0 ? -4 : 15;
        part(`arm_${side}`, 'torso', [px, 47, 0], [loX, 20, -6], [hiX, 53, 8], 'fur', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 1.1, 46.8, 0.2, 4.1, 3.6, 3.6, 2.4, wolfLit, 'fur');
          rod([[px - s * 1.4, 46.8, 0.0, 2.8], [px + s * 1.1, 45.4, 0.2, 2.6]], PS_PAL.brigMid, 'fur');
          rod(
            [
              [px + s * 1.4, 42.0, 0.3, 2.5],
              [px + s * 2.2, 34.4, 1.3, 2.6],
              [px + s * 2.4, 29.4, 2.1, 2.5],
            ],
            (x, y, z) => (y >= 30 && y <= 34 ? PS_PAL.brigLit(x, y, z) : PS_PAL.brigDark(x, y, z)),
            'fur',
          );
          ellipsoid(px + s * 2.5, 25.0, 2.9, 1.9, 2.2, 2.0, PS_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Wrapped quiet-sole woodland tracker boots grounded y = 0..2 (1 draw each, diagonal lacing vs horizontal stripes!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 25, 0], [loX, 0, -6], [hiX, 30, 8], 'fur', ({ rod, box }) => {
          rod(
            [
              [lx, 27.0, 0.0, 3.2],
              [lx + s * 0.2, 15.0, 0.0, 2.9],
              [lx + s * 0.3, 4.0, 0.3, 2.8],
            ],
            (x, y, z) => {
              if (y >= 13 && y <= 16) return PS_PAL.brigMid(x, y, z);
              return Math.abs(Math.sin(y * 0.5 + x * 0.9)) > 0.72 ? PS_PAL.brigLit(x, y, z) : PS_PAL.brigDark(x, y, z);
            },
            'fur',
          );
          box(lx - 2, 0, -4, lx + 2, 2, 4, PS_PAL.brigDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 6, PS_PAL.brigMid, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 3, PS_PAL.brigMid, 'fur');
        });
      }
    },
  });
}

export const POACHER_STALKER_ENTRY = buildOutlawEntry({
  id: POACHER_STALKER_ID,
  name: '银林潜猎盗猎者',
  nameEn: 'Silverwoods Poacher Stalker',
  lore: '匿踪于低语森林密林深处的通缉偷猎哨探，暗苔兜帽与围脖掩藏面容，狼皮护肩压着斜背栎木箭筒，腰间琥珀陷阱提灯在薄雾林道中若隐若现。',
  biomeId: 'whispering_forest',
  subBiomeId: 'whispering_forest',
  polityId: 'concord_emerald_bough',
  belt: 'temperate_frontier',
  bountyArchetype: 'woodland_poacher_tracker',
  campRole: 'forest_snare_lookout',
  subBiomes: ['whispering_forest', 'silverwoods', 'eastmere_woods', 'goblin_watchtower_camp'],
  climateTags: ['woodland', 'misty_canopy', 'temperate'],
  tier: 2,
  rarityTier: 2,
  sizeTier: 'outlaw_scout_tracker',
  voxelSizeMeters: PS_VS,
  bounds: PS_BOUNDS,
  sharedMaterialKeys: PS_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'outlaw', 'bounty', 'poacher', 'forest', 'hostile', 'biped', 'concord_emerald_bough'],
  combatStats: {
    level: 7,
    maxHp: 112,
    ac: 15,
    speed: 10.0,
    abilities: { STR: 12, DEX: 17, CON: 13, INT: 12, WIS: 16, CHA: 10 },
    actions: ['snare_shot', 'shadow_retreat'],
    xpReward: 420,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.12 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.54, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.42, z: -0.22 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: PS_MOTION_PROFILE,
  eyeProfile: PS_EYE_PROFILE,
  eyeSockets: PS_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2c1b10', eyelidHex: '#8f664d' },
    mouth: { bone: 'head', lipHex: '#805742', backingHex: '#1c100f' },
    overlays: { eyeGlow01: 0.30, eyeGlowHex: '#ebb126' },
  },
  speciesTaxonomy: PS_SPECIES,
  variantMatrix: POACHER_STALKER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'timber', fixed: 'emissive_rune' },
  buildVisual: buildSilverwoodsPoacherStalkerVisual,
});

// ============================================================================
// 6. Cinder Ash Marauder Pyro (`volcanic_ashfall`, `cinder_abyss`, rarityTier 4, vs = 0.026m)
//    Charred-iron volcanic marauder champion in horned ash-visor mask, spiked
//    basalt-and-iron pauldrons, cinder-weave cloak, and blazing molten ember
//    chest seal (`emissive_rune`).
//    Materials: ['iron', 'stone', 'fabric', 'emissive_rune', 'skin_living', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const CINDER_MARAUDER_ID = 'npc_out_cinder_ash_marauder_pyro';
const CM_VS = 0.026;
const CM_MATS = Object.freeze(['iron', 'stone', 'fabric', 'emissive_rune', 'skin_living', 'eye_cornea']);
const CM_HEAD_PIVOT_Y = 56;
const CM_EYE_Y = 62;
const CM_EYE_Z = 4;

const CM_PAL = Object.freeze({
  ironLit: paint('metal', 0x6b676e, { variance: 0.04 }),
  ironMid: paint('metal', 0x3b373d, { variance: 0.05 }),
  ironDark: paint('metal', 0x1d1a1f, { variance: 0.05 }),
  basaltLit: paint('ashlar', 0x4f4952, { variance: 0.05 }),
  basaltDark: paint('ashlar', 0x262229, { variance: 0.05 }),
  cloakLit: paint('plaster', 0x5c201a, { variance: 0.05 }),
  cloakMid: paint('plaster', 0x381514, { variance: 0.05 }),
  cloakAsh: paint('plaster', 0x262124, { variance: 0.05 }),
  emberHem: paint('plaster', 0xbf3a19, { variance: 0.04 }),
  skinAsh: paint('plaster', 0x8f8280, { variance: 0.04 }),
  skinShade: paint('plaster', 0x5e5352, { variance: 0.04 }),
  emberCore: 0xfff3c4,
  emberMid: 0xff621a,
  emberEdge: 0xb01e07,
});

const CM_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.494, y: 0, z: -0.286 }),
  max: Object.freeze({ x: 0.494, y: 1.924, z: 0.286 }),
});

const CM_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.78,
  sway: 0.036,
  lateral: 0.022,
  counter: 0.046,
  crestLag: 0.14,
  breathHz: 0.22,
  breath: 0.011,
  curiosity: 0.20,
  windup: 0.42,
  strike: 0.20,
  recovery: 0.44,
});

const CM_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.62,
  moodTint: Object.freeze([0.98, 0.40, 0.10]),
});

const CM_EYE_SOCKETS = makeEyeSockets({
  eyeY: CM_EYE_Y,
  eyeZ: CM_EYE_Z,
  headPivotY: CM_HEAD_PIVOT_Y,
  vs: CM_VS,
  irisHex: '#ff5d1c',
  eyelidHex: '#594a48',
  nocturnal: true,
});

const CM_SPECIES = Object.freeze({
  clade: 'cinder_ash_marauder_champion',
  archetype: 'outlaw_bounty_warlord',
  intelligenceTier: 'High',
  dignityTier: 'VolcanicWarlord',
});

export const CINDER_MARAUDER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'marauder_molten_ember',
    look: Object.freeze({ form: 'molten_ember', polity: 'cinder_abyss' }),
    summaryZh: '熔烬灰冠悍王：双角玄铁灰面铠、棘刺玄武岩肩甲、烬火残破披风与炽烈熔岩胸印',
  }),
  Object.freeze({
    id: 'marauder_brimstone_pyre',
    look: Object.freeze({ form: 'brimstone_pyre', polity: 'cinder_abyss' }),
    summaryZh: '硫磺苍焰悍王：冷灰岩铁重甲、苍紫硫火肩孔与霜白硫焰胸印',
  }),
]);

export function buildCinderAshMarauderPyroVisual(ctx = {}) {
  const isBrimstone = ctx.look?.form === 'brimstone_pyre';
  const emberHem = isBrimstone ? paint('plaster', 0x7c3ec4, { variance: 0.04 }) : CM_PAL.emberHem;
  const cloakLit = isBrimstone ? paint('plaster', 0x3b2447, { variance: 0.05 }) : CM_PAL.cloakLit;
  const gemCore = isBrimstone ? 0xf5ecff : CM_PAL.emberCore;
  const gemMid = isBrimstone ? 0xb452ff : CM_PAL.emberMid;
  const gemEdge = isBrimstone ? 0x561699 : CM_PAL.emberEdge;

  return buildOutlawNpcRig({
    id: CINDER_MARAUDER_ID,
    voxelSizeMeters: CM_VS,
    ctx,
    motionProfile: CM_MOTION_PROFILE,
    materialKeys: CM_MATS,
    eyeSockets: CM_EYE_SOCKETS,
    speciesTaxonomy: CM_SPECIES,
    sculpt(part) {
      // 1. Torso: charred-iron & basalt cuirass, cinder-weave cloak, blazing molten ember chest seal (4 draws)
      part('torso', 'root', [0, 31, 0], [-16, 6, -14], [17, 58, 10], 'iron', ({ box, superellipsoid, capeSheet, royalSkirt, emissiveGem }) => {
        // Towering charred-iron cuirass with craggy basalt chest ridge plates
        superellipsoid(0.5, 45.8, 0.2, 9.6, 9.2, 6.0, 2.52, (x, y, z) => {
          const rib = Math.floor(y) % 4 === 0;
          if (rib) return CM_PAL.ironDark(x, y, z);
          return z >= 3.4 ? CM_PAL.ironLit(x, y, z) : z <= -2.6 ? CM_PAL.ironDark(x, y, z) : CM_PAL.ironMid(x, y, z);
        }, 'iron');
        superellipsoid(0.5, 35.8, 0.1, 7.8, 5.6, 5.2, 2.45, CM_PAL.ironMid, 'iron');
        box(-2, 50, -2, 3, 56, 2, CM_PAL.ironDark, 'iron');

        // Jagged basalt volcanic collar armor rising around back & shoulders
        for (let x = -8; x <= 9; x += 1) {
          const ax = Math.abs(x - 0.5);
          const spike = (x % 3 === 0 ? 2 : 0);
          const topY = Math.round(56.0 - ax * 0.35 + spike);
          box(x, 51, -6, x, Math.min(57, topY), -3, (px, py, pz) => (
            py >= topY - 1 ? CM_PAL.basaltLit(px, py, pz) : CM_PAL.basaltDark(px, py, pz)
          ), 'stone');
        }
        // Heavy basalt ribs framing central ember chest seal
        box(-6, 40, 4, -4, 49, 6, CM_PAL.basaltLit, 'stone');
        box(5, 40, 4, 7, 49, 6, CM_PAL.basaltLit, 'stone');

        // Heavy armored tassets & cinder-weave split tabard (y = 12..32)
        royalSkirt({
          yTop: 32,
          yBot: 12,
          hwTop: 7.8,
          hwBot: 10.2,
          zFTop: 5.2,
          zFBot: 6.6,
          zBTop: -5.2,
          zBBot: -6.6,
          slitBelow: 24,
          slitHalfW: 2.2,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z) => {
            if (y <= 15) return emberHem(x, y, z);
            if (Math.floor(y) % 4 === 0) return CM_PAL.basaltDark(x, y, z);
            return z > 0 ? CM_PAL.ironMid(x, y, z) : CM_PAL.ironDark(x, y, z);
          },
          mat: (_x, y) => (y <= 15 ? 'fabric' : y % 4 === 0 ? 'stone' : 'iron'),
        });
        box(-3, 21, -2, 4, 29, 3, CM_PAL.cloakAsh, 'fabric');

        // Swept tattered cinder-weave cloak fading soot-black -> smoldering crimson-ember hem (minZ = -14 even!)
        capeSheet(52, 6, -5.8, 10.6, 13.4, (t) => 1.0 + 6.8 * t, 2, (x, y, z, t) => {
          const h = hash3(x, y, z, 113);
          if (y <= 11 || (t > 0.72 && h > 0.56)) return emberHem(x, y, z);
          if (t > 0.45 && h > 0.4) return cloakLit(x, y, z);
          return h < 0.3 ? CM_PAL.cloakAsh(x, y, z) : CM_PAL.cloakMid(x, y, z);
        }, 'fabric');
        box(-11, 6, -14, 12, 7, -12, (x, y, z) => (
          (x + y) % 2 === 0 ? emberHem(x, y, z) : CM_PAL.cloakAsh(x, y, z)
        ), 'fabric');

        // Heavy armored belt + glowing molten ember rune vent in waist
        box(-8, 29, -5, 9, 33, 6, CM_PAL.ironDark, 'iron');
        box(-3, 29, 5, 4, 33, 6, CM_PAL.basaltLit, 'stone');

        // Blazing molten ember chest seal (`emissive_rune`, large 4x6x2 core, maxZ = 7 odd!)
        box(-3, 40, 4, 4, 48, 6, CM_PAL.ironDark, 'iron');
        emissiveGem(-1, 41, 6, 2, 46, 7, { coreHex: gemCore, midHex: gemMid, edgeHex: gemEdge });
        // Anchor waist basalt plate cleanly at odd maxZ = 7
        box(-2, 30, 6, 3, 32, 7, CM_PAL.basaltLit, 'stone');
      });

      // 2. Head: horned ash-visor mask, basalt brow ridge, blazing ember eyes (4 draws)
      part('head', 'torso', [0, CM_HEAD_PIVOT_Y, 0], [-12, 53, -10], [13, 75, 10], 'iron', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        box(-2, 55, -2, 3, 59, 3, CM_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 62.6, 0.2, 4.9, 5.2, 4.8, CM_PAL.skinAsh, 'skin_living');

        // Slatted charred-iron ash-visor jaw mask cleanly below eyeY = 62 (never occluding eyes!)
        box(-4, 56, 2, 5, 61, 5, CM_PAL.ironDark, 'iron');
        for (const vx of [-3, -1, 1, 3]) {
          box(vx, 57, 6, vx, 61, 6, CM_PAL.ironLit, 'iron');
        }
        // Rear & crown iron war-helm shell (starts at y = 64!)
        ellipsoid(0.5, 66.8, -0.4, 5.9, 4.2, 5.7, (x, y, z) => (
          z >= 2.0 ? CM_PAL.ironLit(x, y, z) : CM_PAL.ironDark(x, y, z)
        ), 'iron');
        box(-5, 57, -5, 6, 65, -2, CM_PAL.ironDark, 'iron');
        // Flared volcanic basalt brow crest & lateral cheekplates
        box(-6, 64, 3, 7, 66, 6, CM_PAL.basaltLit, 'stone');
        box(0, 65, 4, 1, 71, 6, CM_PAL.basaltLit, 'stone');
        for (const s of [-1, 1]) {
          const cx = s < 0 ? -5 : 5;
          box(cx, 57, 1, cx + (s < 0 ? 1 : 0), 64, 4, CM_PAL.basaltDark, 'stone');
        }
        // Towering swept volcanic horns soaring cleanly to exact odd maxY = 73!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.2, 66.2, 0.4, 1.8],
              [0.5 + s * 8.4, 68.2, 1.4, 1.6],
              [0.5 + s * 10.6, 70.6, 2.8, 1.35],
              [0.5 + s * 9.8, 72.0, 4.0, 1.1],
            ],
            (x, y, z, t) => (t > 0.6 ? CM_PAL.ironLit(x, y, z) : CM_PAL.ironDark(x, y, z)),
            'iron',
          );
          box(s < 0 ? -10 : 9, 72, 3, s < 0 ? -9 : 10, 73, 5, CM_PAL.ironLit, 'iron');
        }
        // Solid dark backing behind eye socket so eye_cornea only emits outward +Z faces
        box(-3, CM_EYE_Y, 2, 4, CM_EYE_Y + 1, 3, CM_PAL.ironDark, 'iron');

        clearBox(-4, CM_EYE_Y, 6, 5, CM_EYE_Y + 1, 12);
        symmetricEyes(CM_EYE_Y, CM_EYE_Z, {
          irisHex: isBrimstone ? 0xc26eff : 0xff5d1c,
          pupilHex: 0x1a0803,
          glintHex: 0xfff8d6,
          scleraHex: 0xffd1b8,
        });
      });

      // 3-4. Spiked basalt-and-iron pauldrons with glowing ember vent cores & heavy gauntlets (2 draws each, x in [-18, 19]!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -10 : 11;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 22, -6], [hiX, 58, 8], 'iron', ({ rod, ellipsoid, superellipsoid, emissiveGem }) => {
          superellipsoid(px + s * 1.8, 50.2, 0.2, 4.6, 4.4, 4.4, 2.55, (x, y, z) => (
            y >= 52 ? CM_PAL.ironLit(x, y, z) : CM_PAL.ironDark(x, y, z)
          ), 'iron');
          // Two jagged iron/basalt spikes projecting outward & upward (symmetric [-18, 19] odd -> 0.00% drift!)
          rod(
            [
              [px + s * 4.2, 52.0, 0.2, 1.8],
              [px + s * 6.4, 55.6, 0.6, 1.4],
            ],
            CM_PAL.ironLit,
            'iron',
          );
          if (s < 0) ellipsoid(-16.8, 50.2, 0.2, 1.4, 2.0, 2.0, CM_PAL.ironLit, 'iron');
          else ellipsoid(17.8, 50.2, 0.2, 1.4, 2.0, 2.0, CM_PAL.ironLit, 'iron');

          // Glowing molten ember pauldron vent (`emissive_rune`, survives LOD1!)
          emissiveGem(s < 0 ? -14 : 12, 48, 3, s < 0 ? -11 : 15, 51, 5, { coreHex: gemCore, midHex: gemMid, edgeHex: gemEdge });

          rod([[px - s * 1.6, 49.4, 0.0, 3.2], [px + s * 1.4, 47.6, 0.2, 3.0]], CM_PAL.ironDark, 'iron');
          rod(
            [
              [px + s * 1.8, 43.8, 0.4, 3.1],
              [px + s * 2.6, 35.8, 1.4, 3.1],
              [px + s * 2.8, 30.6, 2.2, 3.2],
            ],
            (x, y, z) => (y % 4 === 0 ? CM_PAL.ironLit(x, y, z) : CM_PAL.ironMid(x, y, z)),
            'iron',
          );
          ellipsoid(px + s * 2.9, 26.2, 3.0, 2.3, 2.6, 2.4, CM_PAL.ironDark, 'iron');
        });
      }

      // 5-6. Heavy charred-iron sabatons grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 8], 'iron', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.6],
              [lx + s * 0.2, 15.0, 0.0, 3.4],
              [lx + s * 0.3, 4.0, 0.3, 3.2],
            ],
            (x, y, z) => (y >= 12 && y <= 16 ? CM_PAL.ironLit(x, y, z) : CM_PAL.ironDark(x, y, z)),
            'iron',
          );
          box(lx - 3, 13, -3, lx + 3, 16, 4, CM_PAL.ironLit, 'iron');
          box(lx - 3, 0, -4, lx + 3, 2, 4, CM_PAL.ironDark, 'iron');
          box(lx - 3, 0, 5, lx + 3, 2, 7, CM_PAL.ironMid, 'iron');
          box(lx - 2, 3, -3, lx + 2, 4, 3, CM_PAL.ironMid, 'iron');
        });
      }
    },
  });
}

export const CINDER_MARAUDER_ENTRY = buildOutlawEntry({
  id: CINDER_MARAUDER_ID,
  name: '熔烬灰冠悍王',
  nameEn: 'Cinder Ash Marauder Pyro',
  lore: '横行灰烬火山裂谷的恶名悍匪统领，头戴双角炭铁栅格灰面罩，双肩巍耸棘刺玄武岩与炭铁重甲，残破烬纹披风拂地，胸膛熔岩火印与肩孔余烬永不熄灭。',
  biomeId: 'volcanic_ashfall',
  subBiomeId: 'volcanic_ashfall',
  polityId: 'cinder_abyss',
  belt: 'volcanic_frontier',
  bountyArchetype: 'volcanic_marauder_champion',
  campRole: 'cinder_raid_warlord',
  subBiomes: ['volcanic_ashfall', 'cinder_charred_thicket', 'obsidian_altar_camp', 'ash_wastes'],
  climateTags: ['volcanic', 'ashfall', 'ember_wind'],
  tier: 4,
  rarityTier: 4,
  sizeTier: 'outlaw_bounty_warlord',
  voxelSizeMeters: CM_VS,
  bounds: CM_BOUNDS,
  sharedMaterialKeys: CM_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'outlaw', 'bounty', 'marauder', 'volcanic', 'champion', 'hostile', 'biped', 'cinder_abyss'],
  combatStats: {
    level: 14,
    maxHp: 248,
    ac: 18,
    speed: 8.6,
    abilities: { STR: 20, DEX: 13, CON: 19, INT: 12, WIS: 12, CHA: 15 },
    actions: ['cinder_cleave', 'ash_nova_slam'],
    xpReward: 1120,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.34, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.60, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.48, z: -0.26 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: CM_MOTION_PROFILE,
  eyeProfile: CM_EYE_PROFILE,
  eyeSockets: CM_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#1d1a1f', eyelidHex: '#594a48' },
    mouth: { bone: 'head', lipHex: '#4f4646', backingHex: '#1a0a07' },
    overlays: { eyeGlow01: 0.62, eyeGlowHex: '#ff5d1c' },
  },
  speciesTaxonomy: CM_SPECIES,
  variantMatrix: CINDER_MARAUDER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'iron', secondary: 'stone', fixed: 'emissive_rune' },
  buildVisual: buildCinderAshMarauderPyroVisual,
});
