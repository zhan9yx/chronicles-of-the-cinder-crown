/**
 * @file src/content/packs/fauna/underdark_and_frontier_denizens_npcs/denizensA.js
 * Three articulated subterranean Underdark denizen NPCs (vs = 0.024m..0.025m):
 *   1. `npc_udk_drow_silk_weaver_matron` (`deepwell_underdark`, `drow_underdark_clans`, vs = 0.025m)
 *   2. `npc_udk_deepwell_runesmith_surveyor` (`deepwell_underdark`, `commonwealth_copperanvil`, vs = 0.024m)
 *   3. `npc_udk_fungal_myconid_herbalist` (`deepwell_underdark`, `deepwell_delvers`, vs = 0.024m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildDenizenEntry,
  buildDenizenNpcRig,
  hash3,
  makeEyeSockets,
} from './denizenRigKit.js';

// ============================================================================
// 1. Drow Silk-Weaver Matron (`deepwell_underdark`, `drow_underdark_clans`, vs = 0.025m)
//    Obsidian-skinned Drow master weaver with snow-white twin-braided chignon,
//    crescent silver tiara, spider-silk plum-and-silver brocade mantle, and
//    glowing violet bioluminescent chest brooch (`emissive_rune`).
//    Materials: ['silk', 'brass', 'fabric', 'emissive_rune', 'skin_living', 'fur', 'eye_cornea']
//    Draws: torso(4) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const DROW_WEAVER_ID = 'npc_udk_drow_silk_weaver_matron';
const DW_VS = 0.025;
const DW_MATS = Object.freeze(['silk', 'brass', 'fabric', 'emissive_rune', 'skin_living', 'fur', 'eye_cornea']);
const DW_HEAD_PIVOT_Y = 55;
const DW_EYE_Y = 60;
const DW_EYE_Z = 4;

const DW_PAL = Object.freeze({
  skinLit: paint('plaster', 0x524c66, { variance: 0.03 }),
  skinMid: paint('plaster', 0x3b364c, { variance: 0.03 }),
  skinShade: paint('plaster', 0x262233, { variance: 0.04 }),
  hairLit: paint('fur', 0xf3f5fc, { variance: 0.02 }),
  hairMid: paint('fur', 0xd6dced, { variance: 0.03 }),
  hairShade: paint('fur', 0xa6b0cc, { variance: 0.04 }),
  plumLit: paint('silk', 0x6f2d7e, { variance: 0.04 }),
  plumMid: paint('silk', 0x4b1c57, { variance: 0.04 }),
  plumDeep: paint('silk', 0x2c0e36, { variance: 0.05 }),
  liningDark: paint('plaster', 0x1b1424, { variance: 0.04 }),
  liningTrim: paint('plaster', 0x342645, { variance: 0.04 }),
  silverLit: paint('metal', 0xebf0f7, { variance: 0.03 }),
  silverMid: paint('metal', 0xbac4d6, { variance: 0.04 }),
  silverDeep: paint('metal', 0x7b869c, { variance: 0.04 }),
  broochCore: 0xfae8ff,
  broochMid: 0xc248ff,
  broochEdge: 0x6d14b8,
});

const DW_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.375, y: 0, z: -0.275 }),
  max: Object.freeze({ x: 0.375, y: 1.800, z: 0.275 }),
});

const DW_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.88,
  sway: 0.028,
  lateral: 0.014,
  counter: 0.042,
  crestLag: 0.09,
  breathHz: 0.26,
  breath: 0.007,
  curiosity: 0.28,
  windup: 0.30,
  strike: 0.16,
  recovery: 0.32,
});

const DW_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.48,
  moodTint: Object.freeze([0.78, 0.24, 0.98]),
});

const DW_EYE_SOCKETS = makeEyeSockets({
  eyeY: DW_EYE_Y,
  eyeZ: DW_EYE_Z,
  headPivotY: DW_HEAD_PIVOT_Y,
  vs: DW_VS,
  irisHex: '#c93aff',
  eyelidHex: '#353045',
  nocturnal: true,
});

const DW_SPECIES = Object.freeze({
  clade: 'drow_silk_weaver',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'MatronArtisan',
});

export const DROW_WEAVER_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'matron_plum_spider_silk',
    look: Object.freeze({ form: 'plum_spider_silk', polity: 'drow_underdark_clans' }),
    summaryZh: '幽暗蛛丝织母：黑曜肌肤、雪白双髻麻花发、弯月银冠、梅紫银纹蛛丝大氅与辉光紫晶胸针',
  }),
  Object.freeze({
    id: 'matron_indigo_silverweb',
    look: Object.freeze({ form: 'indigo_silverweb', polity: 'drow_underdark_clans' }),
    summaryZh: '银网密典织师：暮蓝银丝蛛锦长袍、冰蓝荧光胸针与素银新月冕饰',
  }),
]);

export function buildDrowSilkWeaverMatronVisual(ctx = {}) {
  const isIndigo = ctx.look?.form === 'indigo_silverweb';
  const silkLit = isIndigo ? paint('silk', 0x2e4a8a, { variance: 0.04 }) : DW_PAL.plumLit;
  const silkMid = isIndigo ? paint('silk', 0x1e3263, { variance: 0.04 }) : DW_PAL.plumMid;
  const silkDeep = isIndigo ? paint('silk', 0x121e3d, { variance: 0.05 }) : DW_PAL.plumDeep;
  const gemCore = isIndigo ? 0xe8fbff : DW_PAL.broochCore;
  const gemMid = isIndigo ? 0x45d6ff : DW_PAL.broochMid;
  const gemEdge = isIndigo ? 0x1565c0 : DW_PAL.broochEdge;

  return buildDenizenNpcRig({
    id: DROW_WEAVER_ID,
    voxelSizeMeters: DW_VS,
    ctx,
    motionProfile: DW_MOTION_PROFILE,
    materialKeys: DW_MATS,
    eyeSockets: DW_EYE_SOCKETS,
    speciesTaxonomy: DW_SPECIES,
    sculpt(part) {
      // 1. Torso: spider-silk plum-and-silver brocade gown & scalloped mantle, glowing violet brooch (4 draws)
      part('torso', 'root', [0, 31, 0], [-14, 2, -14], [15, 58, 10], 'silk', ({ box, ellipsoid, superellipsoid, capeSheet, royalSkirt, emissiveGem, rod }) => {
        // Slender aristocratic bodice with silver spider-web ribbing
        superellipsoid(0.5, 45.8, 0.2, 7.6, 8.2, 4.9, 2.35, (x, y, z) => {
          const ax = Math.abs(x - 0.5);
          const web = Math.abs(Math.sin(ax * 0.85 - (y - 44) * 0.42));
          if (z >= 3.5 && web < 0.14) return DW_PAL.silverLit(x, y, z);
          if (z >= 3.2) return silkLit(x, y, z);
          return z <= -2.5 ? silkDeep(x, y, z) : silkMid(x, y, z);
        }, 'silk');
        superellipsoid(0.5, 35.8, 0.1, 6.2, 5.4, 4.5, 2.28, (x, y, z) => (
          z >= 3.6 && Math.abs(x - 0.5) <= 1.1 ? DW_PAL.silverMid(x, y, z) : silkMid(x, y, z)
        ), 'silk');
        // Inset internal torso neck stem strictly in x in [-1,2], z in [-1,2]
        box(-1, 50, -1, 2, 55, 2, silkDeep, 'silk');
        // Sculpted upturned silver-edged high matriarch collar framing back of neck
        for (let x = -7; x <= 8; x += 1) {
          const ax = Math.abs(x - 0.5);
          const h = Math.round(55.5 - ax * 0.42);
          box(x, 51, -5, x, h, -3, (px, py, pz) => (
            py >= h - 1 || ax >= 6.5 ? DW_PAL.silverLit(px, py, pz) : silkDeep(px, py, pz)
          ), 'silk');
        }
        box(-5, 51, -3, 6, 52, 4, DW_PAL.silverMid, 'brass');

        // Flared spider-silk brocade royal skirt over dark obsidian undergown (y = 4..32)
        royalSkirt({
          yTop: 32,
          yBot: 4,
          hwTop: 6.2,
          hwBot: 9.2,
          zFTop: 4.8,
          zFBot: 6.8,
          zBTop: -4.8,
          zBBot: -6.8,
          slitBelow: 22,
          slitHalfW: 1.5,
          pleatAmp: 0.45,
          thick: 2,
          shadeFn: (x, y, z, _t, face) => {
            const ax = Math.abs(x - 0.5);
            if (y <= 5) return DW_PAL.silverLit(x, y, z);
            if (face === 'side') return y <= 6 ? DW_PAL.silverMid(x, y, z) : silkDeep(x, y, z);
            const webArc = Math.abs(Math.sin(ax * 0.72) + Math.cos(y * 0.36));
            if (face === 'front' && z > 0 && webArc < 0.22) return DW_PAL.silverMid(x, y, z);
            if (face === 'front' && ax >= 1.4 && ax <= 2.3 && y <= 23) return DW_PAL.silverLit(x, y, z);
            return z > 0 ? silkLit(x, y, z) : silkDeep(x, y, z);
          },
          mat: (x, y, _z, _t, face) => {
            const ax = Math.abs(x - 0.5);
            if (y <= 5) return 'brass';
            if (face === 'front' && ax >= 1.4 && ax <= 2.3 && y <= 23) return 'brass';
            return 'silk';
          },
        });
        // Solid obsidian inner undergown peeking through front skirt slit
        box(-3, 5, -2, 4, 24, 3, DW_PAL.liningDark, 'fabric');

        // Sweeping spider-silk mantle cape flaring down to y = 2 (minZ = -14 aligned)
        capeSheet(53, 2, -5.2, 9.6, 12.8, (t) => 1.0 + 5.8 * t, 2, (x, y, z, t) => {
          const ax = Math.abs(x - 0.5);
          if (y <= 4 || ax >= 8.4 + 2.6 * t) return DW_PAL.silverLit(x, y, z);
          // Geometric woven spider-web rosette centered on upper-mid back
          const dy = y - 34;
          const dist = Math.hypot(ax, dy * 0.88);
          const spoke = Math.abs(Math.sin(Math.atan2(dy, ax) * 4));
          if (dist <= 9.0 && (Math.abs(dist - 4.0) <= 0.55 || Math.abs(dist - 7.5) <= 0.55 || (dist >= 1.5 && spoke < 0.16))) {
            return DW_PAL.silverLit(x, y, z);
          }
          return Math.sin((x - 0.5) * 0.5) > 0.3 ? silkLit(x, y, z) : y < 18 ? silkDeep(x, y, z) : silkMid(x, y, z);
        }, 'silk');
        // Solid floor-length anchor hem locking minZ = -14 cleanly for LOD1
        box(-11, 2, -14, 12, 4, -10, (x, y, z) => (
          y === 2 ? DW_PAL.silverMid(x, y, z) : silkDeep(x, y, z)
        ), 'silk');
        box(-10, 50, -6, 11, 53, 2, silkMid, 'silk');

        // Filigree silver mantle shoulder arcs & waist spider clasp
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.2, 51.0, 4.4, 1.3],
              [0.5 + s * 8.2, 52.0, 0.2, 1.4],
              [0.5 + s * 7.6, 51.2, -4.6, 1.3],
            ],
            DW_PAL.silverLit,
            'brass',
          );
        }
        box(-7, 30, -5, 8, 33, 6, DW_PAL.liningTrim, 'fabric');
        ellipsoid(0.5, 31.5, 5.8, 2.3, 2.1, 0.9, DW_PAL.silverLit, 'brass');
        box(-3, 30, 5, 4, 33, 6, DW_PAL.silverDeep, 'brass');

        // Faceted octagonal silver bezel + glowing violet bioluminescent chest brooch (lowered clear of collar, maxZ = 7 odd!)
        box(-2, 41, 4, 3, 46, 6, DW_PAL.silverLit, 'brass');
        box(-3, 42, 4, 4, 45, 6, DW_PAL.silverMid, 'brass');
        emissiveGem(-1, 42, 6, 2, 45, 7, { coreHex: gemCore, midHex: gemMid, edgeHex: gemEdge });
        // Solid hem extension anchoring skirt/front cleanly to odd maxZ = 7 for 0.00% LOD1 Z drift
        box(-3, 4, 6, 4, 5, 7, DW_PAL.silverMid, 'brass');
      });

      // 2. Head: twilight-obsidian Drow face, pointed ears, snow-white twin-braided chignon, crescent silver tiara (4 draws)
      part('head', 'torso', [0, DW_HEAD_PIVOT_Y, 0], [-10, 52, -12], [11, 73, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        // Neck seated cleanly inside torso stem
        box(-2, 54, -2, 3, 58, 3, DW_PAL.skinShade, 'skin_living');
        // Refined oval obsidian-slate Drow head
        ellipsoid(0.5, 61.5, 0.2, 4.7, 5.3, 4.7, (x, y, z) => (
          z >= 2.2 ? DW_PAL.skinLit(x, y, z) : z <= -2.0 ? DW_PAL.skinShade(x, y, z) : DW_PAL.skinMid(x, y, z)
        ), 'skin_living');
        box(-3, 57, 3, 4, 62, 5, DW_PAL.skinLit, 'skin_living');
        // Delicate slender nose & subtle plum-slate lip accent
        box(0, 58, 6, 1, 59, 6, DW_PAL.skinLit, 'skin_living');
        box(-1, 57, 5, 2, 57, 5, DW_PAL.skinMid, 'skin_living');
        // Pointed aristocratic Drow ears angled cleanly out & back (thickened base for LOD1 6-connectivity)
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 4.2, 60.4, 0.4, 1.4],
              [0.5 + s * 6.2, 61.2, -0.4, 1.3],
              [0.5 + s * 7.8, 62.2, -1.2, 1.15],
            ],
            DW_PAL.skinLit,
            'skin_living',
          );
        }

        // Snow-white swept crown hair & delicate arched white brows strictly at y = DW_EYE_Y + 2
        const hairTone = (x, y, z) => {
          const wave = Math.sin((x - 0.5) * 1.15 + y * 0.55);
          if (wave > 0.35 || y >= 65) return DW_PAL.hairLit(x, y, z);
          return wave < -0.45 ? DW_PAL.hairShade(x, y, z) : DW_PAL.hairMid(x, y, z);
        };
        box(-3, DW_EYE_Y + 2, 5, -1, DW_EYE_Y + 2, 5, DW_PAL.hairLit, 'fur');
        box(2, DW_EYE_Y + 2, 5, 4, DW_EYE_Y + 2, 5, DW_PAL.hairLit, 'fur');
        ellipsoid(0.5, 65.0, -0.7, 5.4, 3.6, 5.4, hairTone, 'fur');
        ellipsoid(0.5, 61.0, -3.4, 5.1, 4.4, 3.0, hairTone, 'fur');

        // Signature SNOW-WHITE TWIN-BRAIDED CHIGNON BUNS at rear-sides + braided tails
        for (const s of [-1, 1]) {
          const cx = 0.5 + s * 5.2;
          ellipsoid(cx, 65.0, -4.6, 2.7, 2.7, 2.7, hairTone, 'fur');
          // Silver hair-pin band clasping each chignon bun
          ellipsoid(cx, 65.0, -4.0, 2.9, 0.9, 1.0, DW_PAL.silverLit, 'brass');
          // Braided tail curving forward neatly beside temples down to collar
          rod(
            [
              [cx, 63.0, -4.2, 1.4],
              [0.5 + s * 5.0, 58.6, -2.6, 1.3],
              [0.5 + s * 4.4, 55.2, 0.6, 1.2],
            ],
            hairTone,
            'fur',
          );
        }
        // Central back braided bridge uniting twin chignons securely for LOD1
        box(-4, 63, -7, 5, 66, -4, hairTone, 'fur');

        // Signature CRESCENT SILVER TIARA crowning brow to odd maxY = 71 (2-vox anchored horns for LOD1)
        ellipsoid(0.5, 64.5, 0.2, 5.8, 1.1, 5.5, DW_PAL.silverMid, 'brass');
        box(-5, 64, 4, 6, 65, 5, DW_PAL.silverLit, 'brass');
        // Swept upturned silver crescent horns framing central jewel peak
        box(-4, 65, 4, -3, 67, 5, DW_PAL.silverLit, 'brass');
        box(-4, 68, 4, -2, 69, 5, DW_PAL.silverLit, 'brass');
        box(4, 65, 4, 5, 67, 5, DW_PAL.silverLit, 'brass');
        box(3, 68, 4, 5, 69, 5, DW_PAL.silverLit, 'brass');
        box(-1, 65, 4, 2, 69, 6, DW_PAL.silverLit, 'brass');
        box(0, 69, 4, 1, 71, 6, DW_PAL.silverLit, 'brass');
        // Subtle silver circlet tie wrapping rear crown
        box(-5, 64, -5, 6, 65, -4, DW_PAL.silverMid, 'brass');

        clearBox(-4, DW_EYE_Y, 6, 5, DW_EYE_Y + 1, 12);
        symmetricEyes(DW_EYE_Y, DW_EYE_Z, {
          irisHex: isIndigo ? 0x45d6ff : 0xc93aff,
          pupilHex: isIndigo ? 0x0a1c3d : 0x240638,
          glintHex: 0xffffff,
          scleraHex: 0xf6eef9,
        });
      });

      // 3-4. Flared spider-silk bell sleeves & obsidian-slate weaver hands (2 draws each, locked to x in [-14,15] -> 0.00% drift)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -14 : 5;
        const hiX = s < 0 ? -4 : 15;
        part(`arm_${side}`, 'torso', [px, 49, 0], [loX, 22, -6], [hiX, 56, 8], 'silk', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.8, 48.8, 0.2, 3.8, 4.0, 3.8, 2.45, silkLit, 'silk');
          rod([[px - s * 1.6, 49.0, 0.0, 3.0], [px + s * 1.2, 47.6, 0.2, 2.8]], silkMid, 'silk');
          rod(
            [
              [px + s * 1.6, 43.8, 0.4, 2.7],
              [px + s * 2.5, 35.6, 1.4, 3.0],
              [px + s * 2.8, 29.8, 2.4, 3.3],
            ],
            (x, y, z) => (y <= 31 ? DW_PAL.silverLit(x, y, z) : z >= 1.5 ? silkLit(x, y, z) : silkDeep(x, y, z)),
            'silk',
          );
          ellipsoid(px + s * 2.9, 26.2, 3.1, 1.9, 2.3, 2.0, DW_PAL.skinLit, 'skin_living');
        });
      }

      // 5-6. Obsidian-plum spider-silk boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 8], 'fabric', ({ rod, box }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.2],
              [lx + s * 0.2, 15.0, 0.0, 2.9],
              [lx + s * 0.3, 4.0, 0.3, 2.8],
            ],
            DW_PAL.liningDark,
            'fabric',
          );
          box(lx - 2, 0, -4, lx + 2, 2, 4, DW_PAL.liningDark, 'fabric');
          box(lx - 2, 0, 5, lx + 2, 2, 6, DW_PAL.liningTrim, 'fabric');
          box(lx - 2, 3, -3, lx + 2, 4, 3, DW_PAL.liningTrim, 'fabric');
        });
      }
    },
  });
}

export const DROW_WEAVER_ENTRY = buildDenizenEntry({
  id: DROW_WEAVER_ID,
  name: '幽暗蛛丝织母',
  nameEn: 'Drow Silk-Weaver Matron',
  lore: '栖居于深井幽暗地窟的卓尔织造大师，黑曜肌肤映衬雪白双髻麻花辫与弯月银冠，身披梅紫银纹蛛丝锦袍与大氅，胸前紫晶辉光胸针照亮地底蛛网工坊。',
  biomeId: 'deepwell_underdark',
  subBiomeId: 'deepwell_underdark',
  polityId: 'drow_underdark_clans',
  belt: 'underdark',
  settlementType: 'subterranean_enclave',
  profession: 'silk_weaver_matron',
  subBiomes: ['deepwell_underdark', 'underdark_mycelium_cavern', 'drow_silk_enclaves', 'cavern_bazaars'],
  climateTags: ['subterranean', 'humid_cool', 'bioluminescent'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'underdark_humanoid_matron',
  role: 'drow_silk_weaver_matron',
  voxelSizeMeters: DW_VS,
  bounds: DW_BOUNDS,
  sharedMaterialKeys: DW_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'denizen', 'underdark', 'drow', 'weaver', 'artisan', 'friendly', 'biped', 'drow_underdark_clans'],
  combatStats: {
    level: 10,
    maxHp: 132,
    ac: 16,
    speed: 9.0,
    abilities: { STR: 10, DEX: 17, CON: 13, INT: 16, WIS: 15, CHA: 18 },
    actions: ['silk_snare', 'shadow_loom_ward'],
    xpReward: 620,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.28, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.58, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_cloak', parentBoneId: 'torso', position: { x: 0, y: 0.44, z: -0.22 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: DW_MOTION_PROFILE,
  eyeProfile: DW_EYE_PROFILE,
  eyeSockets: DW_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#d6dced', eyelidHex: '#353045' },
    mouth: { bone: 'head', lipHex: '#593657', backingHex: '#1c1021' },
    overlays: { eyeGlow01: 0.46, eyeGlowHex: '#c93aff' },
  },
  speciesTaxonomy: DW_SPECIES,
  variantMatrix: DROW_WEAVER_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 30, elevationDeg: 16, primary: 'silk', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildDrowSilkWeaverMatronVisual,
});

// ============================================================================
// 2. Deepwell Runesmith Surveyor (`deepwell_underdark`, `commonwealth_copperanvil`, vs = 0.024m)
//    Broad-shouldered subterranean Dwarven surveyor with brass miners' helm
//    housing a warm glowing amber headlamp crystal (`emissive_rune`), forked
//    copper beard, riveted canvas harness, and rolled blueprint satchel.
//    Materials: ['fabric', 'fur', 'brass', 'iron', 'skin_living', 'emissive_rune', 'eye_cornea']
//    Draws: torso(3) + head(5) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 14
// ============================================================================

export const DEEPWELL_SURVEYOR_ID = 'npc_udk_deepwell_runesmith_surveyor';
const DS_VS = 0.024;
const DS_MATS = Object.freeze(['fabric', 'fur', 'brass', 'iron', 'skin_living', 'emissive_rune', 'eye_cornea']);
const DS_HEAD_PIVOT_Y = 42;
const DS_EYE_Y = 46;
const DS_EYE_Z = 4;

const DS_PAL = Object.freeze({
  canvasLit: paint('plaster', 0x4b747a, { variance: 0.04 }),
  canvasMid: paint('plaster', 0x36555b, { variance: 0.04 }),
  canvasDeep: paint('plaster', 0x22383d, { variance: 0.05 }),
  parchmentLit: paint('plaster', 0xe8d9b5, { variance: 0.03 }),
  parchmentShade: paint('plaster', 0xc2af84, { variance: 0.04 }),
  leatherLit: paint('fur', 0x694225, { variance: 0.04 }),
  leatherDark: paint('fur', 0x3f2614, { variance: 0.04 }),
  copperBeardLit: paint('fur', 0xc95e24, { variance: 0.04 }),
  copperBeardMid: paint('fur', 0x9c4214, { variance: 0.04 }),
  copperBeardDark: paint('fur', 0x69290c, { variance: 0.05 }),
  brassLit: paint('metal', 0xf2c85b, { variance: 0.03 }),
  brassMid: paint('metal', 0xc79230, { variance: 0.04 }),
  brassDeep: paint('metal', 0x825b19, { variance: 0.05 }),
  ironLit: paint('metal', 0x6f7785, { variance: 0.04 }),
  ironDark: paint('metal', 0x3a404a, { variance: 0.05 }),
  skinLit: paint('plaster', 0xe0a584, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb87e60, { variance: 0.04 }),
  lampCore: 0xfff8cf,
  lampMid: 0xffb833,
  lampEdge: 0xd96b0b,
});

const DS_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.408, y: 0, z: -0.240 }),
  max: Object.freeze({ x: 0.408, y: 1.440, z: 0.240 }),
});

const DS_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.78,
  sway: 0.032,
  lateral: 0.02,
  counter: 0.038,
  crestLag: 0.06,
  breathHz: 0.28,
  breath: 0.009,
  curiosity: 0.25,
  windup: 0.42,
  strike: 0.20,
  recovery: 0.40,
});

const DS_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.22,
  moodTint: Object.freeze([0.85, 0.56, 0.18]),
});

const DS_EYE_SOCKETS = makeEyeSockets({
  eyeY: DS_EYE_Y,
  eyeZ: DS_EYE_Z,
  headPivotY: DS_HEAD_PIVOT_Y,
  vs: DS_VS,
  irisHex: '#c47b1d',
  eyelidHex: '#b37a5d',
});

const DS_SPECIES = Object.freeze({
  clade: 'dwarf_deepwell_surveyor',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'GuildSurveyor',
});

export const DEEPWELL_SURVEYOR_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'surveyor_copper_brass_helm',
    look: Object.freeze({ form: 'copper_brass_helm', polity: 'commonwealth_copperanvil' }),
    summaryZh: '深井符匠勘测员：宽肩矮人、黄铜矿盔暖珀探灯晶核、双叉赤铜长须、铆钉帆布背带与卷筒蓝图包',
  }),
  Object.freeze({
    id: 'surveyor_cobalt_quartz_assayer',
    look: Object.freeze({ form: 'cobalt_quartz_assayer', polity: 'commonwealth_copperanvil' }),
    summaryZh: '钴晶矿层测绘师：靛蓝耐火工装、古铜矿盔浅金晶灯与赤金双叉须',
  }),
]);

export function buildDeepwellRunesmithSurveyorVisual(ctx = {}) {
  const isCobalt = ctx.look?.form === 'cobalt_quartz_assayer';
  const tunicLit = isCobalt ? paint('plaster', 0x3b598a, { variance: 0.04 }) : DS_PAL.canvasLit;
  const tunicMid = isCobalt ? paint('plaster', 0x293f66, { variance: 0.04 }) : DS_PAL.canvasMid;
  const tunicDeep = isCobalt ? paint('plaster', 0x1a2a47, { variance: 0.05 }) : DS_PAL.canvasDeep;
  const lampCore = isCobalt ? 0xfffce0 : DS_PAL.lampCore;
  const lampMid = isCobalt ? 0xffe066 : DS_PAL.lampMid;
  const lampEdge = isCobalt ? 0xc2921d : DS_PAL.lampEdge;

  return buildDenizenNpcRig({
    id: DEEPWELL_SURVEYOR_ID,
    voxelSizeMeters: DS_VS,
    ctx,
    motionProfile: DS_MOTION_PROFILE,
    materialKeys: DS_MATS,
    eyeSockets: DS_EYE_SOCKETS,
    speciesTaxonomy: DS_SPECIES,
    sculpt(part) {
      // 1. Torso: broad canvas surveyor tunic, riveted leather X-harness, compass badge & rolled blueprint satchel (3 draws: fabric, fur, brass)
      part('torso', 'root', [0, 22, 0], [-14, 6, -14], [15, 46, 10], 'fabric', ({ box, ellipsoid, superellipsoid, royalSkirt, rod }) => {
        // Broad sturdy dwarven barrel chest
        superellipsoid(0.5, 34.0, -0.3, 10.4, 8.0, 5.6, 2.42, (x, y, z) => (
          z >= 3.2 ? tunicLit(x, y, z) : z <= -2.8 ? tunicDeep(x, y, z) : tunicMid(x, y, z)
        ), 'fabric');
        superellipsoid(0.5, 24.4, -0.2, 9.4, 5.0, 5.4, 2.38, tunicMid, 'fabric');
        // Inset internal torso neck stem strictly inside x in [-1,2], z in [-1,2]
        box(-1, 38, -1, 2, 43, 2, tunicDeep, 'fabric');
        // Sturdy folded collar rim
        ellipsoid(0.5, 41.2, -0.1, 6.4, 1.4, 5.2, tunicLit, 'fabric');

        // Knee-length heavy surveyor canvas coat skirt (y = 10..24)
        royalSkirt({
          yTop: 24,
          yBot: 10,
          hwTop: 8.8,
          hwBot: 10.4,
          zFTop: 5.2,
          zFBot: 6.2,
          zBTop: -5.2,
          zBBot: -6.2,
          slitBelow: 16,
          slitHalfW: 1.5,
          pleatAmp: 0.3,
          thick: 2,
          shadeFn: (x, y, z) => (
            y <= 11 ? DS_PAL.leatherDark(x, y, z) : z > 0 ? tunicMid(x, y, z) : tunicDeep(x, y, z)
          ),
          mat: (_x, y) => (y <= 11 ? 'fur' : 'fabric'),
        });

        // Riveted leather X-harness & wide tool belt (2-vox thick crisp straps preventing LOD1 stipple)
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 6.8, 41.2, 3.8, 1.55],
              [0.5 + s * 6.2, 33.8, 5.4, 1.5],
              [0.5 + s * 5.2, 24.2, 5.6, 1.45],
            ],
            DS_PAL.leatherLit,
            'fur',
          );
          rod(
            [
              [0.5 + s * 6.8, 41.2, 2.0, 1.5],
              [0.5 + s * 6.8, 41.2, -3.5, 1.5],
              [0.5 + s * 5.5, 33.0, -5.8, 1.4],
              [0.5 + s * 4.5, 24.0, -5.8, 1.4],
            ],
            DS_PAL.leatherDark,
            'fur',
          );
          // Even-aligned solid brass harness rivets tucked onto shoulder straps
          box(s < 0 ? -7 : 6, 37, 5, s < 0 ? -6 : 7, 38, 6, DS_PAL.brassLit, 'brass');
        }
        // Deep slate-teal background tunic panel behind forked beard so twin tails read crisply
        box(-2, 27, 4, 3, 39, 5, tunicDeep, 'fabric');
        // Heavy riveted utility belt + brass buckle + side sample pouches
        box(-10, 21, -6, 11, 24, 6, DS_PAL.leatherDark, 'fur');
        box(-2, 20, 6, 3, 25, 7, DS_PAL.brassLit, 'brass');
        box(-1, 21, 6, 2, 24, 7, DS_PAL.leatherDark, 'fur');
        box(-11, 16, -3, -9, 22, 3, DS_PAL.leatherLit, 'fur');
        box(10, 16, -3, 12, 22, 3, DS_PAL.leatherLit, 'fur');
        box(-11, 19, 1, -10, 20, 2, DS_PAL.brassMid, 'brass');
        box(11, 19, 1, 12, 20, 2, DS_PAL.brassMid, 'brass');

        // Sleek small brass surveyor compass badge shifted lower to y = 25..28 so beard fork stays wide open!
        box(-1, 26, 5, 2, 28, 7, DS_PAL.brassLit, 'brass');

        // Signature ROLLED BLUEPRINT SATCHEL slung diagonally across rear torso (minZ = -12 aligned!)
        box(-7, 25, -9, 8, 35, -5, DS_PAL.leatherDark, 'fur');
        box(-6, 26, -10, 7, 34, -8, DS_PAL.leatherLit, 'fur');
        // Rolled cream parchment blueprint tube projecting proudly at top/sides
        rod(
          [
            [-9.5, 38.0, -9.2, 2.5],
            [0.5, 36.2, -9.8, 2.6],
            [10.0, 34.4, -9.2, 2.5],
          ],
          (x, y, z) => (
            Math.abs(y - 36.2) > 1.2 || hash3(x, y, z, 19) > 0.6
              ? DS_PAL.parchmentShade(x, y, z)
              : DS_PAL.parchmentLit(x, y, z)
          ),
          'fabric',
        );
        // Brass end-caps locking rolled blueprint cylinder
        ellipsoid(-9.8, 38.1, -9.2, 1.3, 2.7, 2.7, DS_PAL.brassLit, 'brass');
        ellipsoid(10.3, 34.3, -9.2, 1.3, 2.7, 2.7, DS_PAL.brassLit, 'brass');
        // Retaining leather straps wrapping blueprint roll to satchel
        box(-4, 32, -12, -2, 40, -6, DS_PAL.leatherDark, 'fur');
        box(3, 31, -12, 5, 39, -6, DS_PAL.leatherDark, 'fur');
        box(-4, 35, -12, -2, 36, -11, DS_PAL.brassMid, 'brass');
        box(3, 34, -12, 5, 35, -11, DS_PAL.brassMid, 'brass');
      });

      // 2. Head: ruddy dwarven face, forked copper beard, domed brass miners' helm & warm amber headlamp (5 draws)
      part('head', 'torso', [0, DS_HEAD_PIVOT_Y, 0], [-10, 26, -10], [11, 61, 10], 'skin_living', ({ box, clearBox, ellipsoid, rod, symmetricEyes, emissiveGem }) => {
        box(-2, 41, -2, 3, 46, 3, DS_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 48.0, 0.2, 5.2, 5.0, 4.9, (x, y, z) => (
          z >= 2.0 ? DS_PAL.skinLit(x, y, z) : DS_PAL.skinShade(x, y, z)
        ), 'skin_living');
        box(-3, 44, 3, 4, 49, 5, DS_PAL.skinLit, 'skin_living');
        // Proud broad dwarven nose strictly below eyes
        box(0, 44, 6, 1, 45, 7, DS_PAL.skinLit, 'skin_living');

        // Bushy copper-red dwarven brows at y = DS_EYE_Y + 2
        box(-4, DS_EYE_Y + 2, 5, -1, DS_EYE_Y + 2, 6, DS_PAL.copperBeardMid, 'fur');
        box(2, DS_EYE_Y + 2, 5, 5, DS_EYE_Y + 2, 6, DS_PAL.copperBeardMid, 'fur');

        // Copper-red hair peeking cleanly beneath helm rear
        ellipsoid(0.5, 47.0, -3.4, 5.4, 4.2, 3.0, DS_PAL.copperBeardDark, 'fur');

        // Signature FORKED COPPER BEARD with bold clean gap between twin braids!
        const beardTone = (x, y, z) => {
          const wave = Math.sin(y * 1.35 + x * 0.45);
          if (wave > 0.28 || z >= 6.0) return DS_PAL.copperBeardLit(x, y, z);
          return wave < -0.42 ? DS_PAL.copperBeardDark(x, y, z) : DS_PAL.copperBeardMid(x, y, z);
        };
        // Wide copper mustache & jaw anchor
        box(-4, 43, 4, 5, 43, 6, DS_PAL.copperBeardLit, 'fur');
        box(-5, 41, 1, 6, 43, 5, DS_PAL.copperBeardMid, 'fur');
        box(-4, 40, 4, 5, 41, 6, DS_PAL.copperBeardMid, 'fur');
        // Twin forked braided tails leaving crisp open gap x in [-1, 2] below y = 39!
        for (const s of [-1, 1]) {
          const bx = 0.5 + s * 3.4;
          rod(
            [
              [bx, 41.2, 5.0, 1.8, 1.8, 1.6],
              [bx + s * 0.8, 35.8, 5.8, 1.65, 1.6, 1.45],
              [bx + s * 1.3, 30.2, 5.9, 1.45, 1.45, 1.3],
              [bx + s * 1.4, 28.0, 5.6, 1.15, 1.2, 1.1],
            ],
            beardTone,
            'fur',
          );
          const rx0 = Math.round(bx + s * 0.8) - 1;
          const rx1 = Math.round(bx + s * 0.8) + 1;
          box(rx0, 35, 5, rx1, 36, 7, DS_PAL.brassLit, 'brass');
          const lx0 = Math.round(bx + s * 1.3) - 1;
          const lx1 = Math.round(bx + s * 1.3) + 1;
          box(lx0, 31, 5, lx1, 32, 7, DS_PAL.brassMid, 'brass');
        }
        // Carve crisp fork slot strictly below mustache chin anchor
        clearBox(-1, 26, 3, 2, 39, 9);

        // Signature DOMED BRASS MINERS' HELM with broad flared brim & central strengthening crest (maxY = 59 odd!)
        ellipsoid(0.5, 50.6, 0.0, 7.6, 1.2, 7.3, (x, y, z) => (
          Math.hypot(x - 0.5, z) >= 6.4 ? DS_PAL.brassLit(x, y, z) : DS_PAL.brassDeep(x, y, z)
        ), 'brass');
        ellipsoid(0.5, 53.8, -0.2, 6.1, 4.6, 6.0, (x, y, z) => (
          y <= 52 ? DS_PAL.brassDeep(x, y, z) : z >= 2.2 ? DS_PAL.brassLit(x, y, z) : DS_PAL.brassMid(x, y, z)
        ), 'brass');
        // Raised longitudinal helm ridge crest reaching odd maxY = 59
        box(-1, 55, -5, 2, 58, 5, DS_PAL.brassLit, 'brass');
        box(0, 58, -4, 1, 59, 4, DS_PAL.brassLit, 'brass');

        // Brass lamp housing bezel framing glowing amber headlamp crystal (`emissive_rune`, even-aligned!)
        box(-3, 51, 4, 4, 56, 6, DS_PAL.brassDeep, 'brass');
        emissiveGem(-2, 52, 6, 3, 55, 7, { coreHex: lampCore, midHex: lampMid, edgeHex: lampEdge });
        // Upper brow clearance so helm brim never shadows eyes
        clearBox(-4, DS_EYE_Y, 6, 5, DS_EYE_Y + 1, 12);

        symmetricEyes(DS_EYE_Y, DS_EYE_Z, {
          irisHex: 0xc47b1d,
          pupilHex: 0x241404,
          glintHex: 0xfffaf0,
        });
      });

      // 3-4. Heavy rolled-sleeve tunic arms & thick riveted leather gauntlets (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -11 : 12;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 38, 0], [loX, 16, -6], [hiX, 44, 8], 'fabric', ({ rod, ellipsoid, superellipsoid }) => {
          superellipsoid(px + s * 0.6, 38.0, 0.2, 4.1, 4.0, 4.1, 2.48, tunicLit, 'fabric');
          rod([[px - s * 2.0, 38.2, 0.0, 3.2], [px + s * 1.2, 37.0, 0.2, 3.0]], tunicMid, 'fabric');
          rod(
            [
              [px + s * 1.6, 34.0, 0.4, 3.2],
              [px + s * 2.2, 26.8, 1.4, 2.9],
            ],
            tunicMid,
            'fabric',
          );
          // Thick riveted leather miner gloves/gauntlets
          rod(
            [
              [px + s * 2.3, 25.0, 1.8, 3.1],
              [px + s * 2.5, 19.6, 2.8, 2.8],
            ],
            DS_PAL.leatherLit,
            'fur',
          );
          ellipsoid(px + s * 2.6, 18.8, 3.2, 2.5, 2.4, 2.5, DS_PAL.leatherDark, 'fur');
        });
      }

      // 5-6. Steel-bound subterranean dwarven mining boots grounded y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -5 : 6;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 20, 0], [loX, 0, -6], [hiX, 25, 8], 'iron', ({ rod, box }) => {
          rod(
            [
              [lx, 22.0, 0.0, 3.8],
              [lx + s * 0.2, 11.5, 0.0, 3.6],
              [lx + s * 0.2, 3.8, 0.4, 3.5],
            ],
            (x, y, z) => (y >= 13 ? DS_PAL.ironDark(x, y, z) : DS_PAL.ironLit(x, y, z)),
            'iron',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 4, DS_PAL.ironDark, 'iron');
          box(lx - 3, 0, 5, lx + 3, 2, 7, DS_PAL.ironLit, 'iron');
          box(lx - 2, 3, -3, lx + 2, 4, 4, DS_PAL.ironLit, 'iron');
        });
      }
    },
  });
}

export const DEEPWELL_SURVEYOR_ENTRY = buildDenizenEntry({
  id: DEEPWELL_SURVEYOR_ID,
  name: '深井符匠勘测员',
  nameEn: 'Deepwell Runesmith Surveyor',
  lore: '铜砧联邦派驻深井地窟的宽肩矮人勘测匠师，头戴镶嵌暖珀探灯晶核的黄铜矿盔，双叉赤铜长须束以铜环，斜背铆钉帆布工具带与卷筒蓝图皮包，穿行于地下裂隙之间。',
  biomeId: 'deepwell_underdark',
  subBiomeId: 'deepwell_underdark',
  polityId: 'commonwealth_copperanvil',
  belt: 'underdark',
  settlementType: 'mining_outpost',
  profession: 'runesmith_surveyor',
  subBiomes: ['deepwell_underdark', 'copperanvil_delves', 'underdark_mycelium_cavern', 'mining_galleries'],
  climateTags: ['subterranean', 'cool_rock', 'mineral_rich'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'stout_dwarf_surveyor',
  role: 'deepwell_runesmith_surveyor',
  voxelSizeMeters: DS_VS,
  bounds: DS_BOUNDS,
  sharedMaterialKeys: DS_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'denizen', 'underdark', 'dwarf', 'surveyor', 'runesmith', 'friendly', 'biped', 'commonwealth_copperanvil'],
  combatStats: {
    level: 9,
    maxHp: 148,
    ac: 17,
    speed: 7.5,
    abilities: { STR: 15, DEX: 11, CON: 17, INT: 16, WIS: 14, CHA: 12 },
    actions: ['runic_flare', 'pick_brace'],
    xpReward: 560,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.24, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.06, y: -0.46, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'back_pack', parentBoneId: 'torso', position: { x: 0, y: 0.34, z: -0.24 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: DS_MOTION_PROFILE,
  eyeProfile: DS_EYE_PROFILE,
  eyeSockets: DS_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#8a3a12', eyelidHex: '#b37a5d' },
    mouth: { bone: 'head', lipHex: '#a3654e', backingHex: '#2b160e' },
    overlays: { eyeGlow01: 0.18, eyeGlowHex: '#ffb833' },
  },
  speciesTaxonomy: DS_SPECIES,
  variantMatrix: DEEPWELL_SURVEYOR_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 16, primary: 'brass', secondary: 'fabric', fixed: 'emissive_rune' },
  buildVisual: buildDeepwellRunesmithSurveyorVisual,
});

// ============================================================================
// 3. Fungal Myconid Herbalist (`deepwell_underdark`, `deepwell_delvers`, vs = 0.024m)
//    Gentle bipedal sentient Myconid spore-herbalist with wide spotted
//    indigo-and-lavender mushroom cap, glowing turquoise gill underside
//    (`emissive_rune`), pale fibrous torso with mossy herb sling, and
//    expressive dark eyes set cleanly beneath the cap rim!
//    Materials: ['skin_living', 'foliage', 'fabric', 'silk', 'emissive_rune', 'eye_cornea']
//    Draws: torso(3) + head(4) + arm_L(2) + arm_R(2) + leg_L(1) + leg_R(1) = 13
// ============================================================================

export const MYCONID_HERBALIST_ID = 'npc_udk_fungal_myconid_herbalist';
const MH_VS = 0.024;
const MH_MATS = Object.freeze(['skin_living', 'foliage', 'fabric', 'silk', 'emissive_rune', 'eye_cornea']);
const MH_HEAD_PIVOT_Y = 40;
const MH_EYE_Y = 44;
const MH_EYE_Z = 4;

const MH_PAL = Object.freeze({
  stalkLit: paint('plaster', 0xf0eaf2, { variance: 0.03 }),
  stalkMid: paint('plaster', 0xd6cce0, { variance: 0.04 }),
  stalkShade: paint('plaster', 0xb3a5c2, { variance: 0.04 }),
  stalkBase: paint('plaster', 0x998fa1, { variance: 0.05 }),
  capDeep: paint('silk', 0x2a1b66, { variance: 0.04 }),
  capMid: paint('silk', 0x453096, { variance: 0.04 }),
  capLit: paint('silk', 0x624ac2, { variance: 0.04 }),
  capSpotLit: paint('plaster', 0xf0e6ff, { variance: 0.02 }),
  capSpotMid: paint('plaster', 0xd6baff, { variance: 0.03 }),
  mossLit: paint('fur', 0x68ab4e, { variance: 0.05 }),
  mossMid: paint('fur', 0x448035, { variance: 0.05 }),
  mossDeep: paint('fur', 0x295422, { variance: 0.06 }),
  twineLit: paint('plaster', 0xa88a63, { variance: 0.04 }),
  twineDark: paint('plaster', 0x6b5236, { variance: 0.04 }),
  gillCore: 0xd9fffa,
  gillMid: 0x3ef0d8,
  gillEdge: 0x0ca69c,
});

const MH_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.312, y: 0, z: -0.312 }),
  max: Object.freeze({ x: 0.312, y: 1.536, z: 0.312 }),
});

const MH_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'slime_body_slam',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.74,
  sway: 0.038,
  lateral: 0.022,
  counter: 0.036,
  crestLag: 0.14,
  breathHz: 0.24,
  breath: 0.010,
  curiosity: 0.34,
  windup: 0.38,
  strike: 0.18,
  recovery: 0.36,
});

const MH_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.30,
  moodTint: Object.freeze([0.24, 0.94, 0.85]),
});

const MH_EYE_SOCKETS = makeEyeSockets({
  eyeY: MH_EYE_Y,
  eyeZ: MH_EYE_Z,
  headPivotY: MH_HEAD_PIVOT_Y,
  vs: MH_VS,
  irisHex: '#1d2759',
  eyelidHex: '#cbbdd9',
  nocturnal: true,
});

const MH_SPECIES = Object.freeze({
  clade: 'myconid_spore_herbalist',
  archetype: 'humanoid_npc',
  intelligenceTier: 'High',
  dignityTier: 'GroveHerbalist',
});

export const MYCONID_HERBALIST_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'myconid_indigo_turquoise_gill',
    look: Object.freeze({ form: 'indigo_turquoise_gill', polity: 'deepwell_delvers' }),
    summaryZh: '菌盖灵芝药师：宽幅靛紫星斑菇盖、辉光青绿菌褶、淡纤维菌体斜挎苔藓药囊与温顺黑曜眼眸',
  }),
  Object.freeze({
    id: 'myconid_jade_amber_gill',
    look: Object.freeze({ form: 'jade_amber_gill', polity: 'deepwell_delvers' }),
    summaryZh: '碧盖金褶采菌师：苍翠玉斑宽帽菇盖、暖金荧光菌褶与青苔藤蔓背篓',
  }),
]);

// Soft organic 2x2..3x3 spot clusters across the indigo mushroom dome (no confetti noise)
const CAP_SPOTS = Object.freeze([
  [-6, 3, 2.3],
  [5, 4, 2.4],
  [-1, -5, 2.6],
  [8, -2, 2.1],
  [-8, -3, 2.1],
  [2, 7, 2.0],
  [-4, 8, 1.9],
  [6, -7, 2.2],
  [-6, -8, 1.9],
  [1, 0, 2.2],
]);

export function buildFungalMyconidHerbalistVisual(ctx = {}) {
  const isJade = ctx.look?.form === 'jade_amber_gill';
  const capDeep = isJade ? paint('silk', 0x164a47, { variance: 0.04 }) : MH_PAL.capDeep;
  const capMid = isJade ? paint('silk', 0x24736c, { variance: 0.04 }) : MH_PAL.capMid;
  const capLit = isJade ? paint('silk', 0x3b9e93, { variance: 0.04 }) : MH_PAL.capLit;
  const spotLit = isJade ? paint('plaster', 0xe2fff5, { variance: 0.02 }) : MH_PAL.capSpotLit;
  const spotMid = isJade ? paint('plaster', 0xaef0d9, { variance: 0.03 }) : MH_PAL.capSpotMid;
  const gillCore = isJade ? 0xfff8d6 : MH_PAL.gillCore;
  const gillMid = isJade ? 0xffc847 : MH_PAL.gillMid;
  const gillEdge = isJade ? 0xc2770e : MH_PAL.gillEdge;

  return buildDenizenNpcRig({
    id: MYCONID_HERBALIST_ID,
    voxelSizeMeters: MH_VS,
    ctx,
    motionProfile: MH_MOTION_PROFILE,
    materialKeys: MH_MATS,
    eyeSockets: MH_EYE_SOCKETS,
    speciesTaxonomy: MH_SPECIES,
    sculpt(part) {
      // 1. Torso: pale fibrous mushroom-stalk body with mossy herb sling & woven pouch (3 draws: skin_living, foliage, fabric)
      part('torso', 'root', [0, 22, 0], [-12, 8, -12], [13, 44, 12], 'skin_living', ({ box, ellipsoid, superellipsoid, rod }) => {
        const stalkTone = (x, y, z) => {
          const rib = Math.sin(Math.atan2(z, x - 0.5) * 6.0);
          if (y <= 14) return MH_PAL.stalkBase(x, y, z);
          if (z >= 2.6 && rib > -0.35) return MH_PAL.stalkLit(x, y, z);
          return rib < -0.58 || z <= -3.2 ? MH_PAL.stalkShade(x, y, z) : MH_PAL.stalkMid(x, y, z);
        };
        // Smooth gentle pear-shaped sentient fungus body
        superellipsoid(0.5, 22.8, 0.0, 8.2, 8.8, 6.8, 2.25, stalkTone, 'skin_living');
        superellipsoid(0.5, 33.4, 0.0, 6.6, 7.2, 5.6, 2.25, stalkTone, 'skin_living');
        // Inset internal stalk neck stem strictly inside x in [-1,2], z in [-1,2]
        box(-1, 38, -1, 2, 42, 2, MH_PAL.stalkMid, 'skin_living');

        // Soft continuous scalloped fungal collar frill around shoulders
        ellipsoid(0.5, 36.2, 0.0, 7.6, 1.3, 6.2, MH_PAL.stalkShade, 'skin_living');

        // Signature MOSSY HERB SLING draped diagonally over left shoulder down to right hip (`foliage`)
        const mossTone = (x, y, z) => (
          hash3(x, y, z, 41) > 0.62 ? MH_PAL.mossLit(x, y, z) : hash3(x, y, z, 13) < 0.25 ? MH_PAL.mossDeep(x, y, z) : MH_PAL.mossMid(x, y, z)
        );
        rod(
          [
            [-6.5, 36.6, 3.0, 2.1],
            [-2.2, 31.4, 7.0, 2.0],
            [3.2, 25.4, 7.6, 2.1],
            [7.6, 20.6, 4.4, 2.2],
          ],
          mossTone,
          'foliage',
        );
        rod(
          [
            [-6.5, 36.6, -2.5, 2.1],
            [-1.8, 31.2, -6.2, 2.0],
            [3.5, 25.4, -6.4, 2.1],
            [7.6, 20.6, -2.0, 2.2],
          ],
          mossTone,
          'foliage',
        );
        // Leafy herb cluster tufts sprouting along front & shoulder of mossy sling
        ellipsoid(-6.2, 38.0, 2.6, 2.3, 1.8, 2.2, MH_PAL.mossLit, 'foliage');
        ellipsoid(2.6, 26.2, 8.2, 2.0, 1.9, 1.6, MH_PAL.mossLit, 'foliage');
        ellipsoid(-1.5, 31.8, 7.6, 1.8, 1.6, 1.4, MH_PAL.mossMid, 'foliage');

        // Woven twine herbalist satchel resting on right hip + shoulder tie (`fabric`)
        box(6, 14, -4, 11, 21, 5, (x, y, z) => (
          y === 20 || y === 15 ? MH_PAL.twineDark(x, y, z) : MH_PAL.twineLit(x, y, z)
        ), 'fabric');
        ellipsoid(8.5, 21.8, 0.5, 2.2, 1.9, 2.8, mossTone, 'foliage');
        // Waist twine girdle tying lower torso snugly
        box(-8, 21, -6, 9, 22, 7, MH_PAL.twineDark, 'fabric');
        box(-2, 20, 6, 3, 23, 8, MH_PAL.twineLit, 'fabric');
      });

      // 2. Head: pale stalk face with expressive dark eyes BELOW wide spotted mushroom cap & glowing turquoise gills (4 draws)
      part('head', 'torso', [0, MH_HEAD_PIVOT_Y, 0], [-14, 38, -14], [15, 65, 14], 'skin_living', ({ box, clearBox, ellipsoid, symmetricEyes }) => {
        // Pale fibrous stalk neck & rounded gentle head
        box(-2, 39, -2, 3, 44, 3, MH_PAL.stalkShade, 'skin_living');
        ellipsoid(0.5, 45.2, 0.2, 5.6, 5.8, 5.2, (x, y, z) => (
          z >= 2.2 ? MH_PAL.stalkLit(x, y, z) : z <= -2.2 ? MH_PAL.stalkShade(x, y, z) : MH_PAL.stalkMid(x, y, z)
        ), 'skin_living');
        box(-3, 41, 3, 4, 47, 5, MH_PAL.stalkLit, 'skin_living');
        // Cute gentle button ridge nose & subtle calm cheek fullness below eyes
        box(0, 42, 6, 1, 43, 6, MH_PAL.stalkLit, 'skin_living');

        // Wide radial GLOWING TURQUOISE GILL UNDERSIDE (`emissive_rune`, 2-vox thick even-aligned!)
        const gillR = 11.2;
        for (let z = -12; z <= 12; z += 1) {
          for (let x = -12; x <= 13; x += 1) {
            const dx = x - 0.5;
            const dz = z - 0.0;
            const r = Math.hypot(dx, dz);
            if (r > gillR || r < 3.6) continue;
            const ang = Math.atan2(dz, dx);
            // Gentle upward tilt at front (+Z) exposes luminous gills AND keeps eyes fully unobstructed!
            const lift = z > 1 ? Math.round((z - 1) * 0.22) : 0;
            const gy0 = 50 + lift;
            const spoke = Math.cos(ang * 14.0);
            const col = spoke > 0.55 || r <= 6.2 ? gillCore : spoke > -0.25 ? gillMid : gillEdge;
            box(x, gy0, z, x, gy0 + 1, z, col, 'emissive_rune');
          }
        }
        // Solid central gill ring connecting directly onto stalk top for LOD0/LOD1 6-connectivity
        ellipsoid(0.5, 50.6, 0.0, 5.8, 1.5, 5.8, gillMid, 'emissive_rune');

        // Signature WIDE SPOTTED INDIGO-AND-LAVENDER MUSHROOM CAP (`silk`, maxY = 63 odd!)
        // Gently domed wide umbrella peaking at y = 63, rMax = 13.5 voxels wide (~0.67m!)
        const capRMax = 13.2;
        for (let y = 51; y <= 63; y += 1) {
          const t = (y - 51) / 12.0;
          // Broad umbrella curve staying wide near base then gracefully rounding over crown
          const rOuter = capRMax * Math.sqrt(Math.max(0, 1.0 - Math.pow(t, 1.82)));
          if (rOuter < 1.0 && y < 63) continue;
          const rFinal = y === 63 ? 2.4 : rOuter;
          const x0 = Math.max(-12, Math.floor(0.5 - rFinal - 1));
          const x1 = Math.min(13, Math.ceil(0.5 + rFinal + 1));
          const z0 = Math.max(-12, Math.floor(-rFinal - 1));
          const z1 = Math.min(13, Math.ceil(rFinal + 1));
          for (let z = z0; z <= z1; z += 1) {
            for (let x = x0; x <= x1; x += 1) {
              const dx = x - 0.5;
              const dz = z;
              const r = Math.hypot(dx, dz);
              if (r > rFinal) continue;
              // Hollow underside shell except near top dome so gills shine unobstructed
              if (y <= 58 && r < Math.max(4.6, rFinal - 2.6)) continue;
              const lift = z > 1 ? Math.round((z - 1) * 0.22) : 0;
              const wy = Math.min(63, y + lift);
              // Check organic 2x2..3x3 lavender-cream cap spots
              let spotDist = 99;
              for (const [sx, sz, sr] of CAP_SPOTS) {
                const d = Math.hypot(dx - sx, dz - sz) / sr;
                if (d < spotDist) spotDist = d;
              }
              let col;
              if (spotDist <= 0.72) col = spotLit(x, wy, z);
              else if (spotDist <= 1.0) col = spotMid(x, wy, z);
              else if (t >= 0.72 || r / Math.max(1, rFinal) < 0.35) col = capLit(x, wy, z);
              else if (wy <= 53) col = capDeep(x, wy, z);
              else col = capMid(x, wy, z);
              box(x, wy, z, x, wy, z, col, 'silk');
            }
          }
        }
        // Smoothly domed crown cap top peaking roundly at odd maxY = 63 (no flat square plateau!)
        ellipsoid(0.5, 61.6, 0.0, 4.2, 2.0, 4.2, (x, y, z) => (
          Math.hypot(x - 0.5, z) <= 1.8 ? spotMid(x, y, z) : capLit(x, y, z)
        ), 'silk');
        // Solid base rim anchor locking minX = -12, maxX = 13, minZ = -12, maxZ = 13 evenly on gill rim
        box(-12, 51, -1, -11, 52, 2, capDeep, 'silk');
        box(12, 51, -1, 13, 52, 2, capDeep, 'silk');
        box(-1, 51, -12, 2, 52, -11, capDeep, 'silk');
        box(-1, 53, 12, 2, 54, 13, capDeep, 'silk');
        // Seal rear lower cap overhang rim so turquoise gills do not poke through back shell at LOD1
        for (let x = -11; x <= 12; x += 1) {
          for (let z = -12; z <= -4; z += 1) {
            const r = Math.hypot(x - 0.5, z);
            if (r >= 9.6 && r <= 12.2) box(x, 50, z, x, 51, z, capDeep, 'silk');
          }
        }

        // Ensure complete clear sightline in front of eyes beneath cap rim!
        clearBox(-5, MH_EYE_Y, 6, 6, MH_EYE_Y + 2, 14);
        symmetricEyes(MH_EYE_Y, MH_EYE_Z, {
          irisHex: isJade ? 0x1e3830 : 0x1d2759,
          pupilHex: 0x060812,
          glintHex: 0xffffff,
          scleraHex: isJade ? 0xfff8dc : 0xdaf7f2,
        });
      });

      // 3-4. Supple pale fibrous arms with gentle mossy wristbands (tucked cleanly inside [-12,13] for 0.00% X drift!)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -8 : 9;
        const loX = s < 0 ? -16 : 4;
        const hiX = s < 0 ? -3 : 17;
        part(`arm_${side}`, 'torso', [px, 35, 0], [loX, 16, -6], [hiX, 40, 8], 'skin_living', ({ rod, ellipsoid }) => {
          rod([[px - s * 2.0, 35.0, 0.0, 2.7], [px + s * 0.8, 33.8, 0.4, 2.4]], MH_PAL.stalkShade, 'skin_living');
          rod(
            [
              [px + s * 1.0, 32.2, 0.6, 2.4],
              [px + s * 1.8, 25.0, 1.8, 2.2],
              [px + s * 2.0, 19.2, 2.8, 2.1],
            ],
            (x, y, z) => (z >= 1.4 ? MH_PAL.stalkLit(x, y, z) : MH_PAL.stalkMid(x, y, z)),
            'skin_living',
          );
          ellipsoid(px + s * 2.0, 18.2, 3.2, 2.0, 2.1, 2.1, MH_PAL.stalkLit, 'skin_living');
          // Mossy herbalist vine wrist-band
          ellipsoid(px + s * 1.9, 21.6, 2.5, 2.5, 1.3, 2.5, MH_PAL.mossLit, 'foliage');
        });
      }

      // 5-6. Sturdy fibrous stalk legs & grounded root-bulb feet y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 18, 0], [loX, 0, -6], [hiX, 23, 8], 'skin_living', ({ rod, box }) => {
          rod(
            [
              [lx, 20.0, 0.0, 3.3],
              [lx + s * 0.2, 10.5, 0.0, 3.2],
              [lx + s * 0.3, 3.6, 0.3, 3.4],
            ],
            (x, y, z) => (y <= 5 ? MH_PAL.stalkBase(x, y, z) : z >= 1.4 ? MH_PAL.stalkLit(x, y, z) : MH_PAL.stalkMid(x, y, z)),
            'skin_living',
          );
          box(lx - 3, 0, -4, lx + 3, 2, 4, MH_PAL.stalkBase, 'skin_living');
          box(lx - 3, 0, 5, lx + 3, 2, 6, MH_PAL.stalkMid, 'skin_living');
        });
      }
    },
  });
}

export const MYCONID_HERBALIST_ENTRY = buildDenizenEntry({
  id: MYCONID_HERBALIST_ID,
  name: '菌盖灵芝药师',
  nameEn: 'Fungal Myconid Herbalist',
  lore: '栖身于深井菌林中的温和蕈人药师，顶着宽幅靛紫星斑蘑菇伞盖，伞下辉光青绿菌褶柔和发光，苍白纤维菌体斜挎青苔药囊与编织草药包，黑亮双眸自帽檐下静静守望洞窟生灵。',
  biomeId: 'deepwell_underdark',
  subBiomeId: 'deepwell_underdark',
  polityId: 'deepwell_delvers',
  belt: 'underdark',
  settlementType: 'fungal_grove',
  profession: 'myconid_herbalist',
  subBiomes: ['deepwell_underdark', 'underdark_mycelium_cavern', 'fungal_groves', 'spore_sanctuaries'],
  climateTags: ['subterranean', 'humid_damp', 'bioluminescent'],
  tier: 3,
  rarityTier: 3,
  sizeTier: 'fungal_myconid_npc',
  role: 'fungal_myconid_herbalist',
  voxelSizeMeters: MH_VS,
  bounds: MH_BOUNDS,
  sharedMaterialKeys: MH_MATS,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'npc', 'denizen', 'underdark', 'myconid', 'fungal', 'herbalist', 'friendly', 'biped', 'deepwell_delvers'],
  combatStats: {
    level: 8,
    maxHp: 126,
    ac: 15,
    speed: 7.5,
    abilities: { STR: 10, DEX: 12, CON: 16, INT: 13, WIS: 18, CHA: 14 },
    actions: ['soothing_spores', 'moss_poultice'],
    xpReward: 480,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.48, z: 0.0 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hand_R', parentBoneId: 'arm_R', position: { x: 0.08, y: -0.42, z: 0.08 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'hip_pouch', parentBoneId: 'torso', position: { x: 0.22, y: -0.05, z: 0.02 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: MH_MOTION_PROFILE,
  eyeProfile: MH_EYE_PROFILE,
  eyeSockets: MH_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#8d7ea1', eyelidHex: '#cbbdd9' },
    mouth: { bone: 'head', lipHex: '#9d8eb0', backingHex: '#2f2640' },
    overlays: { eyeGlow01: 0.22, eyeGlowHex: '#3ef0d8' },
  },
  speciesTaxonomy: MH_SPECIES,
  variantMatrix: MYCONID_HERBALIST_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 28, elevationDeg: 14, primary: 'silk', secondary: 'emissive_rune', fixed: 'foliage' },
  buildVisual: buildFungalMyconidHerbalistVisual,
});
