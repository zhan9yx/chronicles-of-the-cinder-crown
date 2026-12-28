/**
 * @file src/content/packs/fauna/polity_guards_and_guild_champions/guardsB.js
 * Three articulated friendly polity guards & champions (`vs = 0.025m..0.026m`):
 *   4. `npc_guard_greyharbor_admiralty_marine` (`kingdom_greyharbor_south`, vs = 0.025m)
 *   5. `npc_guard_ironthorn_frostcloak_watchman` (`marches_ironthorn`, vs = 0.026m)
 *   6. `npc_guard_steppe_khanate_banner_lancer` (`neutral_steppe_nomad_khanate`, vs = 0.025m)
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  buildGuardEntry,
  buildPolityGuardRig,
  hash3,
  makeEyeSockets,
} from './guardRigKit.js';

// ============================================================================
// 4. Greyharbor Admiralty Marine (`kingdom_greyharbor_south`, vs = 0.025m)
//    Maritime navy-and-brass harbor guard in dark tricorne cap, brass-buttoned
//    navy greatcoat, crimson sash & cuffed sea-boots.
//    Materials: ['fabric', 'brass', 'fur', 'skin_living', 'eye_cornea'] (13 draws)
// ============================================================================

export const GREYHARBOR_ID = 'npc_guard_greyharbor_admiralty_marine';
const GH_VS = 0.025;
const GH_MATS = Object.freeze(['fabric', 'brass', 'fur', 'skin_living', 'eye_cornea']);
const GH_HEAD_PIVOT_Y = 58;
const GH_EYE_Y = 62;
const GH_EYE_Z = 4;

const GH_PAL = Object.freeze({
  navyLit: paint('silk', 0x223c66, { variance: 0.04 }),
  navyMid: paint('silk', 0x162947, { variance: 0.05 }),
  navyDeep: paint('silk', 0x0e1a2e, { variance: 0.05 }),
  tricorneDark: paint('silk', 0x141d2e, { variance: 0.04 }),
  tricorneEdge: paint('silk', 0x25324a, { variance: 0.04 }),
  ivoryTrim: paint('silk', 0xdcd7c8, { variance: 0.03 }),
  crimsonSash: paint('silk', 0xb32634, { variance: 0.05 }),
  crimsonDeep: paint('silk', 0x7a1622, { variance: 0.05 }),
  brassLit: paint('metal', 0xf0c95a, { variance: 0.04 }),
  brassMid: paint('metal', 0xc2922a, { variance: 0.05 }),
  brassDeep: paint('metal', 0x875f18, { variance: 0.05 }),
  leatherLit: paint('fur', 0x5c3c24, { variance: 0.05 }),
  leatherMid: paint('fur', 0x3f2716, { variance: 0.05 }),
  leatherDark: paint('fur', 0x26160c, { variance: 0.05 }),
  skinLit: paint('plaster', 0xe6b894, { variance: 0.03 }),
  skinShade: paint('plaster', 0xc7916d, { variance: 0.03 }),
  hairBrown: 0x3e2a1b,
});

const GH_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.4, y: 0, z: -0.225 }),
  max: Object.freeze({ x: 0.4, y: 1.9, z: 0.225 }),
});

const GH_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'shield_bash',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 1.02,
  sway: 0.036,
  lateral: 0.018,
  counter: 0.06,
  crestLag: 0.1,
  breathHz: 0.34,
  breath: 0.008,
  curiosity: 0.22,
  windup: 0.36,
  strike: 0.17,
  recovery: 0.4,
});

const GH_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.15,
  moodTint: Object.freeze([0.36, 0.72, 0.92]),
});

const GH_EYE_SOCKETS = makeEyeSockets({
  eyeY: GH_EYE_Y,
  eyeZ: GH_EYE_Z,
  headPivotY: GH_HEAD_PIVOT_Y,
  vs: GH_VS,
  irisHex: '#3f9bd4',
  eyelidHex: '#c28d6b',
});

const GH_SPECIES = Object.freeze({
  clade: 'human_marine',
  archetype: 'humanoid_guard',
  intelligenceTier: 'High',
  dignityTier: 'AdmiraltyWatch',
});

export const GREYHARBOR_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'greyharbor_admiralty_navy',
    look: Object.freeze({ form: 'admiralty_navy', polity: 'kingdom_greyharbor_south' }),
    summaryZh: '灰港海政陆战队：深海蓝双排金扣大衣、绯红斜绶带、三角军帽与翻口海靴',
  }),
  Object.freeze({
    id: 'greyharbor_storm_petrel',
    look: Object.freeze({ form: 'storm_petrel', polity: 'kingdom_greyharbor_south' }),
    summaryZh: '灰港风暴港卫：石青舰装大衣、绯红腰带与亮铜肩穗',
  }),
]);

export function buildGreyharborAdmiraltyMarineVisual(ctx = {}) {
  const isStorm = ctx.look?.form === 'storm_petrel';
  const coatMain = isStorm ? paint('silk', 0x263f4d, { variance: 0.05 }) : GH_PAL.navyMid;
  const coatLit = isStorm ? paint('silk', 0x355669, { variance: 0.04 }) : GH_PAL.navyLit;
  const coatDeep = isStorm ? paint('silk', 0x162630, { variance: 0.05 }) : GH_PAL.navyDeep;

  return buildPolityGuardRig({
    id: GREYHARBOR_ID,
    voxelSizeMeters: GH_VS,
    ctx,
    motionProfile: GH_MOTION_PROFILE,
    materialKeys: GH_MATS,
    eyeSockets: GH_EYE_SOCKETS,
    speciesTaxonomy: GH_SPECIES,
    sculpt(part) {
      // 1. Torso: double-breasted navy greatcoat + twin brass button rows + crimson sash + leather belt (3 draws)
      part('torso', 'root', [0, 32, 0], [-12, 16, -10], [13, 60, 10], 'fabric', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Tailored naval greatcoat chest & waist
        superellipsoid(0.5, 48.0, 0.2, 8.2, 8.2, 5.4, 2.35, (x, y, z) => (
          z >= 2.5 ? coatLit(x, y, z) : z <= -2.5 ? coatDeep(x, y, z) : coatMain(x, y, z)
        ), 'fabric');
        superellipsoid(0.5, 37.5, 0.0, 6.6, 5.6, 4.8, 2.3, coatMain, 'fabric');
        // Flared crisp double-breasted naval greatcoat skirts past hips down to y = 18
        for (let y = 18; y <= 33; y += 1) {
          const t = (33 - y) / 15;
          const hw = 6.4 + 1.8 * t;
          const zF = Math.round(4.6 + 0.8 * t);
          const zB = Math.round(-4.6 - 0.9 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            // Subtle crisp split coattail front & back slit near lower hem
            if (y <= 21 && Math.abs(x - 0.5) <= 0.6) continue;
            const trimEdge = Math.abs(x - 0.5) >= hw - 0.9;
            const c = trimEdge ? coatLit : zF >= 5 ? coatMain : coatDeep;
            box(x, y, zB, x, y, zF, c, 'fabric');
          }
        }
        // High standing navy collar + lower tucked ivory cravat (kept cleanly below chin so LOD1 never reads as a beard!)
        box(-4, 53, -4, 5, 57, 4, coatLit, 'fabric');
        box(-2, 48, 4, 3, 52, 5, GH_PAL.ivoryTrim, 'fabric');
        box(-2, 54, -2, 3, 58, 3, coatDeep, 'fabric');

        // Crisp double-breasted naval lapels framing the tucked ivory cravat
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 4.2, 53.0, 4.2, 1.3], [0.5 + s * 2.0, 46.5, 5.4, 1.2]], coatLit, 'fabric');
        }
        box(-5, 34, -6, 6, 36, -4, GH_PAL.brassMid, 'brass');

        // Unmistakable bold CRIMSON OFFICER SASH wrapping waist + hanging side tails + diagonal chest bandolier sash!
        box(-7, 30, -6, 8, 33, 6, (x, y, z) => (y === 30 ? GH_PAL.crimsonDeep(x, y, z) : GH_PAL.crimsonSash(x, y, z)), 'fabric');
        // Draped crimson sash tails at left hip
        rod([[-6.6, 31.0, 2.5, 1.5], [-7.8, 25.0, 3.8, 1.3], [-8.0, 20.5, 4.2, 1.1]], GH_PAL.crimsonSash, 'fabric');
        rod([[-6.2, 30.2, 1.2, 1.3], [-7.0, 23.8, 2.0, 1.1]], GH_PAL.crimsonDeep, 'fabric');
        // Diagonal crimson officer sash crossing chest right-shoulder -> left-hip
        rod([[6.5, 53.2, 3.4, 1.6], [1.5, 45.0, 5.6, 1.5], [-5.2, 33.0, 5.4, 1.5]], GH_PAL.crimsonSash, 'fabric');

        // Dark-oiled leather harbor belt layered tightly over waist sash (`fur` semantic leather!)
        box(-7, 32, -6, 8, 34, 6, GH_PAL.leatherMid, 'fur');
        // Twin columns of gleaming BRASS GREATCOAT BUTTONS rooted solidly into coat front!
        for (const by of [48, 44, 40, 36, 26, 22]) {
          for (const bx of [-2, 3]) {
            box(bx, by, 4, bx, by, 6, GH_PAL.brassLit, 'brass');
          }
        }
        // Heavy gleaming brass naval belt buckle & bold gilded epaulettes on shoulders!
        box(-1, 32, 5, 2, 34, 7, GH_PAL.brassLit, 'brass');
        for (const s of [-1, 1]) {
          const ex0 = Math.min(Math.round(0.5 + s * 5.0), Math.round(0.5 + s * 9.0));
          const ex1 = Math.max(Math.round(0.5 + s * 5.0), Math.round(0.5 + s * 9.0));
          box(ex0, 54, -3, ex1, 55, 3, GH_PAL.brassLit, 'brass');
          box(s < 0 ? ex0 : ex1 - 1, 52, -3, s < 0 ? ex0 + 1 : ex1, 54, 3, GH_PAL.brassMid, 'brass');
        }
      });

      // 2. Head: iconic wide DARK TRICORNE HAT + brass rosette cockade + symmetric sea-blue eyes (4 draws)
      part('head', 'torso', [0, GH_HEAD_PIVOT_Y, 0], [-12, 56, -12], [13, 76, 12], 'fabric', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        // Weathered maritime face centered at x = 0.5
        box(-2, 56, -2, 3, 60, 3, GH_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 63.0, 0.2, 5.1, 5.5, 4.9, (x, y, z) => (z >= 2.2 ? GH_PAL.skinLit(x, y, z) : GH_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 59, 3, 4, 63, 5, GH_PAL.skinLit, 'skin_living');
        clearBox(-4, GH_EYE_Y, 6, 5, GH_EYE_Y + 1, 10);
        // Strong maritime nose, neat mustache & determined brows above eye row
        box(0, 60, 6, 1, 61, 6, GH_PAL.skinLit, 'skin_living');
        box(-2, 59, 5, 3, 59, 6, GH_PAL.hairBrown, 'fur');
        box(-3, GH_EYE_Y + 2, 5, -1, GH_EYE_Y + 2, 5, GH_PAL.hairBrown, 'fur');
        box(2, GH_EYE_Y + 2, 5, 4, GH_EYE_Y + 2, 5, GH_PAL.hairBrown, 'fur');
        // Dark brown hair tucked cleanly under tricorne back
        box(-4, 59, -5, 5, 65, -3, GH_PAL.hairBrown, 'fur');

        // Iconic wide DARK TRICORNE CAP (rounded crown + 3 crisp upturned triangular brims!)
        ellipsoid(0.5, 67.5, -0.2, 5.8, 4.2, 5.6, GH_PAL.tricorneDark, 'fabric');
        // Clear eye row cleanly so front brim never occludes eyes!
        clearBox(-5, GH_EYE_Y, 6, 6, GH_EYE_Y + 1, 11);
        // Front horizontal shelf sitting safely at y = 65..66, flaring upward into crisp front tricorne peak
        box(-7, 65, -4, 8, 66, 6, GH_PAL.tricorneDark, 'fabric');
        // Front upturned peak centered at x = 0.5
        rod([[-7.2, 66.2, 3.0, 1.5], [0.5, 71.2, 6.2, 1.8], [8.2, 66.2, 3.0, 1.5]], GH_PAL.tricorneDark, 'fabric');
        // Left & Right side upturned tricorne wings tapering sharply rearward
        rod([[-7.5, 66.2, 3.0, 1.6], [-8.8, 70.0, -3.5, 1.7], [0.5, 70.8, -7.8, 1.9]], GH_PAL.tricorneEdge, 'fabric');
        rod([[8.5, 66.2, 3.0, 1.6], [9.8, 70.0, -3.5, 1.7], [0.5, 70.8, -7.8, 1.9]], GH_PAL.tricorneEdge, 'fabric');
        // Crisp triangular upturned brim walls bridging crown to rim edges
        for (const s of [-1, 1]) {
          rod([[0.5 + s * 5.2, 67.0, 3.8, 1.6], [0.5 + s * 2.2, 69.5, 5.6, 1.5]], GH_PAL.tricorneDark, 'fabric');
          rod([[0.5 + s * 6.0, 66.5, -1.5, 1.8], [0.5 + s * 4.2, 69.5, -5.2, 1.6]], GH_PAL.tricorneDark, 'fabric');
        }
        // Gleaming GOLD BRAIDED TRIM around tricorne crest & prominent admiralty cockade rosette!
        rod([[-7.2, 67.0, 3.5, 0.9], [0.5, 72.0, 6.3, 1.0], [8.2, 67.0, 3.5, 0.9]], GH_PAL.brassLit, 'brass');
        ellipsoid(3.8, 69.2, 5.8, 1.6, 1.6, 1.0, (x, y) => (
          Math.hypot(x - 3.8, y - 69.2) <= 0.8 ? GH_PAL.brassLit(x, y, 6) : GH_PAL.brassMid(x, y, 6)
        ), 'brass');
        // Subtle crisp crimson/ivory admiralty feather cockade tucked behind rosette
        rod([[4.2, 70.0, 5.4, 1.1], [6.2, 73.2, 4.2, 1.0], [7.8, 74.8, 2.8, 0.85]], GH_PAL.crimsonSash, 'fabric');

        // Vivid symmetric sea-blue eyes!
        symmetricEyes(GH_EYE_Y, GH_EYE_Z, {
          irisHex: 0x3f9bd4,
          pupilHex: 0x0e2236,
          glintHex: 0xf5fbff,
        });
      });

      // 3-4. Navy greatcoat sleeves + folded crimson/ivory turnback cuffs + gold cuff rings (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 56, 8], 'fabric', ({ rod, ellipsoid }) => {
          rod(
            [
              [px - s * 1.5, 50.0, 0.0, 2.8],
              [px + s * 2.5, 42.0, 0.5, 2.6],
              [px + s * 3.8, 33.5, 2.0, 2.6],
            ],
            (x, y, z) => (z >= 1 ? coatLit(x, y, z) : coatMain(x, y, z)),
            'fabric',
          );
          // Bold turned-back naval cuff (crimson outer trim + ivory cuff lip) & gloved fist
          ellipsoid(px + s * 3.8, 31.8, 2.4, 3.0, 2.1, 3.0, GH_PAL.crimsonSash, 'fabric');
          ellipsoid(px + s * 4.0, 27.6, 3.6, 2.3, 2.5, 2.3, GH_PAL.ivoryTrim, 'fabric');
          // Gleaming brass cuff rings & epaulette bullion drop!
          ellipsoid(px + s * 3.6, 34.4, 1.8, 2.85, 0.9, 2.85, GH_PAL.brassLit, 'brass');
          ellipsoid(px + s * 1.4, 52.8, 0.0, 3.4, 1.3, 3.6, GH_PAL.brassLit, 'brass');
        });
      }

      // 5-6. Sturdy cuffed leather SEA-BOOTS grounded cleanly y = 0..2 (`fur` semantic leather, 1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.3],
              [lx + s * 0.4, 16.0, 0.0, 3.1],
              [lx + s * 0.6, 4.0, 0.5, 3.2],
            ],
            (x, y, z) => (
              y >= 20 ? GH_PAL.leatherDark(x, y, z)
                : z >= 1.5 ? GH_PAL.leatherLit(x, y, z) : GH_PAL.leatherMid(x, y, z)
            ),
            'fur',
          );
          // Classic wide folded CUFFED SEA-BOOT top flaring around knee!
          ellipsoid(lx + s * 0.3, 18.2, 0.3, 3.9, 2.2, 3.9, (x, y, z) => (
            y >= 19 ? GH_PAL.leatherLit(x, y, z) : GH_PAL.leatherMid(x, y, z)
          ), 'fur');
          // Heavy waterproof sea-boot sole grounded y = 0..2
          box(lx - 3, 0, -4, lx + 3, 2, 5, GH_PAL.leatherDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 8, GH_PAL.leatherDark, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, GH_PAL.leatherMid, 'fur');
        });
      }
    },
  });
}

export const GREYHARBOR_ENTRY = buildGuardEntry({
  id: GREYHARBOR_ID,
  name: '灰港海政陆战卫',
  nameEn: 'Greyharbor Admiralty Marine',
  lore: '灰港南境王国的海军陆战队港卫，头戴镶金边的深蓝三角军帽与帽徽，身着双排铜扣深海蓝呢子大衣，斜佩绯红军官绶带，脚踏宽翻口防潮海靴。',
  biomeId: 'coastal_saltmarsh_harbor',
  polityId: 'kingdom_greyharbor_south',
  subBiomes: ['coastal_saltmarsh_harbor', 'coastal_harbor', 'port_districts'],
  tier: 3,
  role: 'admiralty_harbor_marine',
  voxelSizeMeters: GH_VS,
  bounds: GH_BOUNDS,
  sharedMaterialKeys: GH_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'guard', 'marine', 'harbor', 'friendly', 'biped', 'kingdom_greyharbor_south', 'coastal_saltmarsh_harbor'],
  combatStats: {
    level: 8,
    maxHp: 132,
    ac: 16,
    speed: 9.5,
    abilities: { STR: 14, DEX: 15, CON: 14, INT: 12, WIS: 13, CHA: 15 },
    actions: ['cutlass_sweep', 'flintlock_volley', 'boarding_brace'],
    xpReward: 620,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.24, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'sash_knot', parentBoneId: 'torso', position: { x: -0.18, y: 0.0, z: 0.15 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: GH_MOTION_PROFILE,
  eyeProfile: GH_EYE_PROFILE,
  eyeSockets: GH_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2b1e14', eyelidHex: '#c28d6b' },
    mouth: { bone: 'head', lipHex: '#9d6a54', backingHex: '#2e1b14' },
    overlays: { eyeGlow01: 0.12, eyeGlowHex: '#3f9bd4' },
  },
  speciesTaxonomy: GH_SPECIES,
  variantMatrix: GREYHARBOR_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'brass', fixed: 'fur' },
  buildVisual: buildGreyharborAdmiraltyMarineVisual,
});

// ============================================================================
// 5. Ironthorn Frostcloak Watchman (`marches_ironthorn`, vs = 0.026m)
//    Tall mountain-pass watchman draped in thick frosted silver-wolf pelt
//    collar over dark iron brigandine with glowing pale-cyan `emissive_rune`
//    pass-lantern clasp.
//    Materials: ['iron', 'fur', 'emissive_rune', 'skin_living', 'eye_cornea'] (13 draws)
// ============================================================================

export const IRONTHORN_ID = 'npc_guard_ironthorn_frostcloak_watchman';
const IT_VS = 0.026;
const IT_MATS = Object.freeze(['iron', 'fur', 'emissive_rune', 'skin_living', 'eye_cornea']);
const IT_HEAD_PIVOT_Y = 60;
const IT_EYE_Y = 64;
const IT_EYE_Z = 4;

const IT_PAL = Object.freeze({
  ironDark: paint('metal', 0x222730, { variance: 0.05 }),
  ironMid: paint('metal', 0x3b4452, { variance: 0.05 }),
  ironLit: paint('metal', 0x6b788c, { variance: 0.05 }),
  rivetBright: 0x9aa9bd,
  wolfFrost: paint('fur', 0xd6dee6, { variance: 0.06 }),
  wolfSilver: paint('fur', 0x9aa7b5, { variance: 0.06 }),
  wolfSlate: paint('fur', 0x5d6875, { variance: 0.06 }),
  wolfDeep: paint('fur', 0x363e47, { variance: 0.06 }),
  beardGrey: paint('fur', 0x7c8691, { variance: 0.05 }),
  skinLit: paint('plaster', 0xe2c4b4, { variance: 0.03 }),
  skinShade: paint('plaster', 0xc29d8b, { variance: 0.03 }),
  cyanCore: 0xe6ffff,
  cyanMid: 0x6be8ff,
  cyanEdge: 0x1ea8d4,
});

const IT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.442, y: 0, z: -0.247 }),
  max: Object.freeze({ x: 0.442, y: 2.002, z: 0.247 }),
});

const IT_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 0.94,
  sway: 0.038,
  lateral: 0.016,
  counter: 0.06,
  crestLag: 0.16,
  breathHz: 0.3,
  breath: 0.009,
  curiosity: 0.22,
  windup: 0.4,
  strike: 0.19,
  recovery: 0.42,
});

const IT_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: true,
  nightGlow: 0.42,
  moodTint: Object.freeze([0.52, 0.92, 1.0]),
});

const IT_EYE_SOCKETS = makeEyeSockets({
  eyeY: IT_EYE_Y,
  eyeZ: IT_EYE_Z,
  headPivotY: IT_HEAD_PIVOT_Y,
  vs: IT_VS,
  irisHex: '#6be0ff',
  eyelidHex: '#b39080',
  nocturnal: true,
});

const IT_SPECIES = Object.freeze({
  clade: 'human_ironthorn_watch',
  archetype: 'humanoid_guard',
  intelligenceTier: 'High',
  dignityTier: 'PassSentinel',
});

export const IRONTHORN_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'ironthorn_silver_wolf_watch',
    look: Object.freeze({ form: 'silver_wolf', polity: 'marches_ironthorn' }),
    summaryZh: '铁棘霜狼守望者：霜银巨狼毛领披风、铆钉暗铁札甲与冰青符文关隘提灯扣',
  }),
  Object.freeze({
    id: 'ironthorn_blizzard_pale',
    look: Object.freeze({ form: 'blizzard_pale', polity: 'marches_ironthorn' }),
    summaryZh: '铁棘雪脊哨卫：冰白雪狼披肩、玄铁重铠与凛青符光胸灯',
  }),
]);

export function buildIronthornFrostcloakWatchmanVisual(ctx = {}) {
  const isPale = ctx.look?.form === 'blizzard_pale';
  const furTop = isPale ? paint('fur', 0xe2e8ee, { variance: 0.05 }) : IT_PAL.wolfFrost;
  const furMid = isPale ? paint('fur', 0xb8c4cf, { variance: 0.05 }) : IT_PAL.wolfSilver;

  return buildPolityGuardRig({
    id: IRONTHORN_ID,
    voxelSizeMeters: IT_VS,
    ctx,
    motionProfile: IT_MOTION_PROFILE,
    materialKeys: IT_MATS,
    eyeSockets: IT_EYE_SOCKETS,
    speciesTaxonomy: IT_SPECIES,
    sculpt(part) {
      // 1. Torso: tall dark iron brigandine + thick frosted silver-wolf pelt collar/cloak + cyan pass-lantern clasp (3 draws)
      part('torso', 'root', [0, 34, 0], [-14, 16, -14], [15, 62, 12], 'iron', ({ box, ellipsoid, superellipsoid, capeSheet, rod }) => {
        // Tall dark-iron riveted BRIGANDINE vest & armored long skirts
        superellipsoid(0.5, 49.0, 0.2, 8.4, 9.0, 5.4, 2.35, (x, y, z) => {
          const lame = y % 3 === 0;
          const rivet = lame && (Math.round(x) + y) % 4 === 0 && z >= 2;
          if (rivet) return IT_PAL.rivetBright;
          return lame ? IT_PAL.ironDark(x, y, z) : z >= 3 ? IT_PAL.ironLit(x, y, z) : IT_PAL.ironMid(x, y, z);
        }, 'iron');
        superellipsoid(0.5, 38.0, 0.0, 6.8, 5.8, 4.9, 2.3, IT_PAL.ironMid, 'iron');
        superellipsoid(0.5, 31.0, 0.0, 7.6, 4.8, 5.3, 2.35, IT_PAL.ironDark, 'iron');
        // Riveted iron waist belt & brigandine tasset skirts down to y = 19
        box(-7, 32, -5, 8, 34, 6, (x, y, z) => (Math.abs(x - 0.5) <= 2 ? IT_PAL.rivetBright : IT_PAL.ironLit(x, y, z)), 'iron');
        for (let y = 19; y <= 31; y += 1) {
          const t = (31 - y) / 12;
          const hw = 6.8 + 1.8 * t;
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            if (y <= 22 && Math.abs(x - 0.5) <= 0.6) continue;
            const rivet = y % 4 === 0 && Math.round(x) % 3 === 0;
            box(x, y, 4, x, y, 5, rivet ? IT_PAL.rivetBright : IT_PAL.ironMid, 'iron');
            box(x, y, -5, x, y, -4, IT_PAL.ironDark, 'iron');
          }
        }
        // High iron collar neck post
        box(-2, 55, -2, 3, 60, 3, IT_PAL.ironMid, 'iron');

        // MASSIVE lush frosted SILVER-WOLF PELT COLLAR & smooth tiered cloak (zero salt-and-pepper confetti!)
        const wolfShade = (x, y, z, t) => {
          const pleat = Math.sin((x - 0.5) * 0.55) * 0.12;
          const depth = t + pleat;
          if (y >= 49 || depth < 0.24) return furTop(x, y, z);
          if (depth < 0.62) return furMid(x, y, z);
          if (y <= 21 || depth > 0.92) return IT_PAL.wolfDeep(x, y, z);
          return IT_PAL.wolfSlate(x, y, z);
        };
        capeSheet(56, 17, -4.6, 9.0, 10.6, (t) => 0.7 + 3.8 * Math.pow(t, 1.1), 3, wolfShade, 'fur');
        // Huge sculpted billowing frosted wolf-pelt ruff encircling upper chest & shoulders!
        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 3.0, 56.5, 4.6, 2.8, 2.6, 2.4],
              [0.5 + s * 8.2, 56.0, 1.5, 3.2, 3.2, 3.0],
              [0.5 + s * 9.8, 52.5, -4.5, 3.4, 3.4, 3.2],
            ],
            wolfShade,
            'fur',
          );
          // Pelt shaggy front tips draping over brigandine shoulders
          rod(
            [
              [0.5 + s * 6.5, 54.0, 4.4, 2.6],
              [0.5 + s * 7.2, 47.0, 5.2, 2.2],
              [0.5 + s * 6.4, 42.5, 5.0, 1.6],
            ],
            wolfShade,
            'fur',
          );
        }
        ellipsoid(0.5, 57.0, -2.5, 8.6, 3.6, 5.4, wolfShade, 'fur');

        // Glowing PALE-CYAN `emissive_rune` PASS-LANTERN CLASP anchored prominently on chest!
        // Dark iron frame housing with 3x4x2 solid luminous core so it blazes vividly at LOD0 & LOD1.
        box(-2, 45, 5, 3, 52, 7, IT_PAL.ironDark, 'iron');
        box(-1, 46, 6, 2, 50, 8, (x, y, z) => {
          const d = Math.hypot(x - 0.5, y - 48.0);
          if (d <= 0.9 && z >= 7) return IT_PAL.cyanCore;
          if (d <= 1.8) return IT_PAL.cyanMid;
          return IT_PAL.cyanEdge;
        }, 'emissive_rune');
        // Matching compact lower rune beacon band on lantern base
        box(-2, 45, 7, 3, 45, 8, IT_PAL.rivetBright, 'iron');
        box(-2, 51, 7, 3, 51, 8, IT_PAL.rivetBright, 'iron');
      });

      // 2. Head: stern dark-iron spangenhelm + frosted wolf-fur rim + symmetric ice-blue eyes (4 draws)
      part('head', 'torso', [0, IT_HEAD_PIVOT_Y, 0], [-12, 58, -12], [13, 76, 10], 'iron', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        // Stern mountain watchman neck & face centered at x = 0.5
        box(-2, 58, -2, 3, 62, 3, IT_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 65.0, 0.2, 5.1, 5.5, 4.9, (x, y, z) => (z >= 2.2 ? IT_PAL.skinLit(x, y, z) : IT_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 61, 3, 4, 65, 5, IT_PAL.skinLit, 'skin_living');
        clearBox(-4, IT_EYE_Y, 6, 5, IT_EYE_Y + 1, 10);
        // Strong nose & sculpted tapered frosted beard framing chin cleanly below eyes
        box(0, 62, 6, 1, 63, 6, IT_PAL.skinLit, 'skin_living');
        box(-2, 60, 4, 3, 61, 5, IT_PAL.beardGrey, 'fur');
        box(-1, 59, 4, 2, 59, 5, IT_PAL.beardGrey, 'fur');
        // Stern grey-frosted brows strictly at y = IT_EYE_Y + 2
        box(-3, IT_EYE_Y + 2, 5, -1, IT_EYE_Y + 2, 5, furTop, 'fur');
        box(2, IT_EYE_Y + 2, 5, 4, IT_EYE_Y + 2, 5, furTop, 'fur');

        // Tall conical riveted IRON SPANGENHELM raised cleanly above eyes!
        ellipsoid(0.5, 69.0, -0.2, 6.0, 4.6, 5.8, (x, y, z) => (
          Math.abs(x - 0.5) <= 1.0 || y === 67 ? IT_PAL.rivetBright : y >= 71 ? IT_PAL.ironLit(x, y, z) : IT_PAL.ironDark(x, y, z)
        ), 'iron');
        clearBox(-4, IT_EYE_Y, 6, 5, IT_EYE_Y + 1, 10);
        // Conical spangenhelm peak
        rod([[0.5, 72.0, -0.2, 3.0], [0.5, 75.0, -0.6, 1.3]], IT_PAL.ironLit, 'iron');
        // Iron cheek guards behind eye line
        for (const s of [-1, 1]) {
          box(s < 0 ? -5 : 5, 60, -2, s < 0 ? -4 : 6, 67, 2, IT_PAL.ironMid, 'iron');
        }
        // Thick frosted SILVER-WOLF FUR TRIM wrapping helm rim & nape guard!
        ellipsoid(0.5, 67.2, -0.6, 6.6, 1.6, 6.4, (x, y, z) => (
          hash3(x, y, z, 53) > 0.45 ? furTop(x, y, z) : furMid(x, y, z)
        ), 'fur');
        box(-5, 60, -6, 6, 66, -4, furMid, 'fur');
        // Clear eye row again so thick fur rim never droops over eye cells!
        clearBox(-4, IT_EYE_Y, 6, 5, IT_EYE_Y + 1, 10);

        // Vivid symmetric pale-ice-cyan eyes!
        symmetricEyes(IT_EYE_Y, IT_EYE_Z, {
          irisHex: 0x6be0ff,
          pupilHex: 0x103042,
          glintHex: 0xf2ffff,
        });
      });

      // 3-4. Dark riveted iron arms + thick frosted wolf-fur cuffs & shoulder drapes (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 52, 0], [loX, 25, -6], [hiX, 58, 8], 'iron', ({ rod, ellipsoid }) => {
          rod(
            [
              [px - s * 1.5, 51.5, 0.0, 3.0],
              [px + s * 2.5, 43.0, 0.5, 2.7],
              [px + s * 3.8, 34.0, 2.2, 2.6],
              [px + s * 4.2, 28.0, 3.4, 2.6],
            ],
            (x, y, z) => (z >= 1 ? IT_PAL.ironLit(x, y, z) : IT_PAL.ironDark(x, y, z)),
            'iron',
          );
          ellipsoid(px + s * 4.2, 27.2, 3.8, 2.5, 2.7, 2.5, IT_PAL.ironMid, 'iron');
          // Thick frosted silver-wolf fur shoulder mantle cap & wrist cuff!
          ellipsoid(px + s * 1.2, 52.8, 0.0, 4.3, 3.2, 4.4, (x, y, z) => (
            y >= 54 ? furTop(x, y, z) : furMid(x, y, z)
          ), 'fur');
          ellipsoid(px + s * 3.9, 32.2, 2.6, 3.2, 2.0, 3.2, furTop, 'fur');
        });
      }

      // 5-6. Tall mountain-lugged dark iron greaves & sabatons y = 0..2 (1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 28, 0], [loX, 0, -6], [hiX, 33, 10], 'iron', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 30.0, 0.0, 3.6],
              [lx + s * 0.4, 17.5, 0.0, 3.4],
              [lx + s * 0.5, 4.0, 0.5, 3.5],
            ],
            (x, y, z) => (
              z >= 1.8 ? IT_PAL.ironLit(x, y, z) : y <= 4 ? IT_PAL.ironDark(x, y, z) : IT_PAL.ironMid(x, y, z)
            ),
            'iron',
          );
          ellipsoid(lx + s * 0.4, 17.0, 2.5, 2.4, 2.3, 1.8, IT_PAL.ironLit, 'iron');
          box(lx - 3, 0, -4, lx + 3, 2, 5, IT_PAL.ironDark, 'iron');
          box(lx - 2, 0, 5, lx + 2, 2, 8, IT_PAL.ironMid, 'iron');
          box(lx - 2, 3, -3, lx + 2, 4, 4, IT_PAL.ironLit, 'iron');
        });
      }
    },
  });
}

export const IRONTHORN_ENTRY = buildGuardEntry({
  id: IRONTHORN_ID,
  name: '铁棘霜披守望卫',
  nameEn: 'Ironthorn Frostcloak Watchman',
  lore: '铁棘边塞的雪山隘口守望者，身形高大，披挂厚重霜银狼裘巨领与斗篷，内着铆钉玄铁札甲，胸扣嵌有散发苍青微光的符文通行灯核。',
  biomeId: 'alpine_snowpeak',
  polityId: 'marches_ironthorn',
  subBiomes: ['alpine_snowpeak', 'alpine_frost_ridge', 'frozen_pass'],
  tier: 3,
  sizeTier: 'tall_mountain_watchman',
  role: 'mountain_pass_watchman',
  voxelSizeMeters: IT_VS,
  bounds: IT_BOUNDS,
  sharedMaterialKeys: IT_MATS,
  liveRigDrawCalls: 13,
  tags: ['fauna', 'npc', 'guard', 'watchman', 'frostcloak', 'friendly', 'biped', 'marches_ironthorn', 'alpine_snowpeak'],
  combatStats: {
    level: 8,
    maxHp: 152,
    ac: 17,
    speed: 9.0,
    abilities: { STR: 16, DEX: 13, CON: 16, INT: 12, WIS: 15, CHA: 13 },
    actions: ['halberd_cleave', 'lantern_flare', 'frost_march_brace'],
    xpReward: 640,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.26, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'pass_lantern', parentBoneId: 'torso', position: { x: 0, y: 0.36, z: 0.18 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: IT_MOTION_PROFILE,
  eyeProfile: IT_EYE_PROFILE,
  eyeSockets: IT_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#4f5862', eyelidHex: '#b39080' },
    mouth: { bone: 'head', lipHex: '#8c726a', backingHex: '#261e1c' },
    overlays: { eyeGlow01: 0.38, eyeGlowHex: '#6be0ff' },
  },
  speciesTaxonomy: IT_SPECIES,
  variantMatrix: IRONTHORN_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fur', secondary: 'iron', fixed: 'emissive_rune' },
  buildVisual: buildIronthornFrostcloakWatchmanVisual,
});

// ============================================================================
// 6. Steppe Khanate Banner Lancer (`neutral_steppe_nomad_khanate`, vs = 0.025m)
//    Lamellar-armored steppe champion in crimson-and-ochre embroidered
//    battle-coat, fur-rimmed pointed steel helm with sweeping red crest &
//    gilded belt.
//    Materials: ['fabric', 'iron', 'brass', 'fur', 'skin_living', 'eye_cornea'] (14 draws)
// ============================================================================

export const STEPPE_ID = 'npc_guard_steppe_khanate_banner_lancer';
const SK_VS = 0.025;
const SK_MATS = Object.freeze(['fabric', 'iron', 'brass', 'fur', 'skin_living', 'eye_cornea']);
const SK_HEAD_PIVOT_Y = 58;
const SK_EYE_Y = 62;
const SK_EYE_Z = 4;

const SK_PAL = Object.freeze({
  crimsonLit: paint('silk', 0xc92c34, { variance: 0.04 }),
  crimsonMid: paint('silk', 0x991e26, { variance: 0.05 }),
  crimsonDeep: paint('silk', 0x631118, { variance: 0.05 }),
  ochreLit: paint('silk', 0xe6a83a, { variance: 0.04 }),
  ochreMid: paint('silk', 0xc48224, { variance: 0.05 }),
  steelLit: paint('metal', 0xc2ccd6, { variance: 0.04 }),
  steelMid: paint('metal', 0x7b8896, { variance: 0.05 }),
  steelDark: paint('metal', 0x3b444f, { variance: 0.05 }),
  goldLit: paint('metal', 0xf0c752, { variance: 0.04 }),
  goldMid: paint('metal', 0xbd8e24, { variance: 0.05 }),
  sableFur: paint('fur', 0x4f3524, { variance: 0.06 }),
  sableLit: paint('fur', 0x7a5439, { variance: 0.05 }),
  crestRedLit: paint('fur', 0xd62b33, { variance: 0.05 }),
  crestRedDeep: paint('fur', 0x8a141c, { variance: 0.05 }),
  bootDark: paint('fur', 0x382316, { variance: 0.05 }),
  bootMid: paint('fur', 0x5c3922, { variance: 0.05 }),
  skinLit: paint('plaster', 0xdba67c, { variance: 0.03 }),
  skinShade: paint('plaster', 0xb8815b, { variance: 0.03 }),
  hairBlack: 0x261a14,
});

const SK_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.4, y: 0, z: -0.275 }),
  max: Object.freeze({ x: 0.4, y: 2.05, z: 0.275 }),
});

const SK_MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'High',
  idle: 'guard',
  strideHz: 1.06,
  sway: 0.038,
  lateral: 0.02,
  counter: 0.07,
  crestLag: 0.24,
  breathHz: 0.33,
  breath: 0.008,
  curiosity: 0.24,
  windup: 0.34,
  strike: 0.16,
  recovery: 0.4,
});

const SK_EYE_PROFILE = Object.freeze({
  pupilShape: 'Round',
  nocturnalDilate: false,
  nightGlow: 0.18,
  moodTint: Object.freeze([0.92, 0.62, 0.28]),
});

const SK_EYE_SOCKETS = makeEyeSockets({
  eyeY: SK_EYE_Y,
  eyeZ: SK_EYE_Z,
  headPivotY: SK_HEAD_PIVOT_Y,
  vs: SK_VS,
  irisHex: '#b8762d',
  eyelidHex: '#b57e58',
});

const SK_SPECIES = Object.freeze({
  clade: 'human_steppe_lancer',
  archetype: 'humanoid_guard',
  intelligenceTier: 'High',
  dignityTier: 'KhanateChampion',
});

export const STEPPE_VARIANTS = Object.freeze([
  Object.freeze({
    id: 'steppe_khanate_crimson_ochre',
    look: Object.freeze({ form: 'crimson_ochre', polity: 'neutral_steppe_nomad_khanate' }),
    summaryZh: '汗国绯赭旗枪卫：层叠札甲、绯红赭金刺绣长袍、貂边尖钢盔与飞扬赤缨',
  }),
  Object.freeze({
    id: 'steppe_khanate_saffron_rider',
    look: Object.freeze({ form: 'saffron_rider', polity: 'neutral_steppe_nomad_khanate' }),
    summaryZh: '汗国藏红金骑：深赭战袍、赤金纹饰与墨铁札甲',
  }),
]);

export function buildSteppeKhanateBannerLancerVisual(ctx = {}) {
  const isSaffron = ctx.look?.form === 'saffron_rider';
  const coatMain = isSaffron ? paint('silk', 0xa86420, { variance: 0.05 }) : SK_PAL.crimsonMid;
  const coatLit = isSaffron ? paint('silk', 0xd68c2e, { variance: 0.04 }) : SK_PAL.crimsonLit;
  const trimMain = isSaffron ? SK_PAL.crimsonLit : SK_PAL.ochreLit;

  return buildPolityGuardRig({
    id: STEPPE_ID,
    voxelSizeMeters: SK_VS,
    ctx,
    motionProfile: SK_MOTION_PROFILE,
    materialKeys: SK_MATS,
    eyeSockets: SK_EYE_SOCKETS,
    speciesTaxonomy: SK_SPECIES,
    sculpt(part) {
      // 1. Torso: crimson-and-ochre battle coat + steel lamellar cuirass + gilded khanate belt + sable trim (4 draws)
      part('torso', 'root', [0, 32, 0], [-14, 15, -12], [15, 60, 10], 'fabric', ({ box, ellipsoid, superellipsoid, rod }) => {
        // Long sweeping steppe crimson-and-ochre embroidered caftan battle-coat!
        superellipsoid(0.5, 48.0, 0.2, 8.2, 8.2, 5.4, 2.35, coatMain, 'fabric');
        superellipsoid(0.5, 37.5, 0.0, 6.8, 5.6, 4.8, 2.3, coatMain, 'fabric');
        // Tailored crimson battle-coat skirts with narrow crisp ochre embroidered hem!
        for (let y = 16; y <= 33; y += 1) {
          const t = (33 - y) / 17;
          const hw = 6.2 + 1.6 * t;
          const zF = Math.round(4.5 + 0.7 * t);
          const zB = Math.round(-4.5 - 0.8 * t);
          for (let x = Math.round(0.5 - hw); x <= Math.round(0.5 + hw); x += 1) {
            // Traditional front & rear riding vents
            if (y <= 21 && Math.abs(x - 0.5) <= 0.7) continue;
            const isGoldHem = y === 18 || (y <= 21 && Math.abs(x - 0.5) <= 1.2) || (y === 19 && Math.abs(x - 0.5) >= hw - 1.0);
            const c = isGoldHem ? trimMain : y <= 19 ? SK_PAL.crimsonDeep : coatLit;
            box(x, y, zB, x, y, zF, c, 'fabric');
          }
        }
        // Plush sable-fur lower hem trim & collar shawl (`fur`)
        box(-8, 16, -5, 9, 17, 5, (x, y, z) => (
          Math.abs(x - 0.5) <= 0.7 ? null : hash3(x, y, z, 61) > 0.4 ? SK_PAL.sableFur(x, y, z) : SK_PAL.sableLit(x, y, z)
        ), 'fur');
        // Overlapping steel collar & sable fur neck mantle
        ellipsoid(0.5, 54.6, 0.0, 6.2, 2.2, 5.4, SK_PAL.sableFur, 'fur');
        box(-2, 54, -2, 3, 59, 3, SK_PAL.steelDark, 'iron');

        // Layered horizontal-plate STEEL LAMELLAR CUIRASS front & back (sleek toned contrast)
        const lamellarShade = (x, y, z) => {
          const row = y % 3;
          const lace = (Math.round(x) + Math.floor(y / 3)) % 3 === 0;
          if (row === 0) return SK_PAL.steelMid(x, y, z);
          if (lace && row === 1) return SK_PAL.steelLit(x, y, z);
          return z >= 4 ? SK_PAL.steelLit(x, y, z) : SK_PAL.steelDark(x, y, z);
        };
        superellipsoid(0.5, 45.5, 0.2, 8.1, 6.8, 5.6, 2.4, (x, y, z) => (
          y >= 39 && y <= 52 && Math.abs(z) >= 2.2 ? lamellarShade(x, y, z) : null
        ), 'iron');
        // Steppe diagonal ochre silk chest sash lapel framing lamellar breastplate
        rod([[-5.2, 52.8, 4.4, 1.3], [0.5, 46.5, 5.6, 1.2], [5.8, 39.2, 4.6, 1.2]], trimMain, 'fabric');

        // Sleek GILDED KHANATE BELT hugged flush to waist with circular embossed sun-plaques!
        box(-7, 32, -5, 8, 34, 5, (x, y, z) => (
          y === 32 ? SK_PAL.goldMid(x, y, z) : SK_PAL.goldLit(x, y, z)
        ), 'brass');
        // Bold sculpted circular central belt boss & flanking gilded plaques
        ellipsoid(0.5, 33.0, 5.6, 2.2, 2.0, 1.0, SK_PAL.goldLit, 'brass');
        for (const s of [-1, 1]) {
          ellipsoid(0.5 + s * 4.4, 33.0, 5.1, 1.3, 1.3, 0.9, SK_PAL.goldLit, 'brass');
          // Hanging gilded khanate nomad strap pendants
          rod([[0.5 + s * 6.8, 32.0, 1.8, 0.85], [0.5 + s * 7.2, 25.0, 2.2, 0.78]], SK_PAL.goldMid, 'brass');
        }
      });

      // 2. Head: fur-rimmed pointed steel helm + sweeping crimson horsetail crest + symmetric amber-brown eyes (4 draws)
      part('head', 'torso', [0, SK_HEAD_PIVOT_Y, 0], [-12, 56, -14], [13, 81, 10], 'iron', ({ box, clearBox, ellipsoid, rod, symmetricEyes }) => {
        // Strong steppe champion neck & face centered at x = 0.5
        box(-2, 56, -2, 3, 60, 3, SK_PAL.skinShade, 'skin_living');
        ellipsoid(0.5, 63.0, 0.2, 5.1, 5.5, 4.9, (x, y, z) => (z >= 2.2 ? SK_PAL.skinLit(x, y, z) : SK_PAL.skinShade(x, y, z)), 'skin_living');
        box(-3, 59, 3, 4, 63, 5, SK_PAL.skinLit, 'skin_living');
        clearBox(-4, SK_EYE_Y, 6, 5, SK_EYE_Y + 1, 10);
        // Sculpted nose, swept steppe mustache flush to face & dark brows strictly at y = SK_EYE_Y + 2
        box(0, 60, 6, 1, 61, 6, SK_PAL.skinLit, 'skin_living');
        box(-3, 59, 5, 4, 59, 5, SK_PAL.hairBlack, 'fur');
        box(-3, SK_EYE_Y + 2, 5, -1, SK_EYE_Y + 2, 5, SK_PAL.hairBlack, 'fur');
        box(2, SK_EYE_Y + 2, 5, 4, SK_EYE_Y + 2, 5, SK_PAL.hairBlack, 'fur');

        // Tall conical fluted POINTED STEEL HELM with tall steel spike finial!
        ellipsoid(0.5, 66.8, -0.2, 5.8, 4.4, 5.6, (x, y, z) => (
          Math.abs(Math.round(x)) % 3 === 0 ? SK_PAL.steelLit(x, y, z) : y >= 69 ? SK_PAL.steelLit(x, y, z) : SK_PAL.steelMid(x, y, z)
        ), 'iron');
        rod([[0.5, 69.5, -0.2, 3.6], [0.5, 73.5, -0.4, 2.2], [0.5, 77.5, -0.5, 1.05]], SK_PAL.steelLit, 'iron');
        // Swept steel lamellar neck-aventail guarding rear neck
        box(-5, 58, -6, 6, 64, -4, (x, y, z) => (y % 2 === 0 ? SK_PAL.steelDark(x, y, z) : SK_PAL.steelMid(x, y, z)), 'iron');
        clearBox(-4, SK_EYE_Y, 6, 5, SK_EYE_Y + 1, 10);

        // Plush SABLE FUR-RIMMED helm brim wrapping cleanly above y = SK_EYE_Y + 2
        ellipsoid(0.5, 65.4, 0.0, 6.7, 1.7, 6.4, (x, y, z) => (
          hash3(x, y, z, 71) > 0.45 ? SK_PAL.sableLit(x, y, z) : SK_PAL.sableFur(x, y, z)
        ), 'fur');
        clearBox(-4, SK_EYE_Y, 6, 5, SK_EYE_Y + 1, 10);

        // Dramatic SWEEPING RED HORSETAIL CREST arching out of the pointed helm finial! (`fur`)
        rod(
          [
            [0.5, 77.5, -0.6, 1.8],
            [0.5, 79.2, -3.5, 2.3],
            [0.5, 75.0, -7.8, 2.7],
            [0.5, 68.0, -10.8, 2.6],
            [0.5, 61.5, -12.0, 2.0],
          ],
          (x, y, z, t) => (t > 0.65 || y <= 65 ? SK_PAL.crestRedDeep(x, y, z) : SK_PAL.crestRedLit(x, y, z)),
          'fur',
        );

        // Vivid symmetric warm amber-bronze steppe eyes!
        symmetricEyes(SK_EYE_Y, SK_EYE_Z, {
          irisHex: 0xc98434,
          pupilHex: 0x24150a,
          glintHex: 0xfff8ea,
        });
      });

      // 3-4. Embroidered crimson-ochre sleeves + steel lamellar pauldrons & bracers (2 draws each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const px = s < 0 ? -9 : 10;
        const loX = s < 0 ? -18 : 6;
        const hiX = s < 0 ? -5 : 19;
        part(`arm_${side}`, 'torso', [px, 50, 0], [loX, 24, -6], [hiX, 56, 8], 'fabric', ({ rod, ellipsoid }) => {
          rod(
            [
              [px - s * 1.5, 50.0, 0.0, 2.8],
              [px + s * 2.5, 41.5, 0.5, 2.6],
              [px + s * 3.8, 33.0, 2.0, 2.4],
              [px + s * 4.2, 27.5, 3.2, 2.4],
            ],
            (x, y, z) => (y >= 46 && y <= 48 ? trimMain(x, y, z) : coatLit(x, y, z)),
            'fabric',
          );
          ellipsoid(px + s * 4.2, 26.8, 3.8, 2.3, 2.5, 2.3, SK_PAL.crimsonDeep, 'fabric');
          // Layered lamellar steel shoulder guard & laced vambrace
          ellipsoid(px + s * 1.2, 51.0, 0.0, 4.0, 3.4, 4.2, (x, y, z) => (
            y % 2 === 0 ? SK_PAL.steelLit(x, y, z) : SK_PAL.steelMid(x, y, z)
          ), 'iron');
          rod(
            [
              [px + s * 3.1, 38.8, 1.0, 2.8],
              [px + s * 3.8, 33.0, 2.2, 2.6],
            ],
            (x, y, z) => (y % 2 === 0 ? SK_PAL.steelLit(x, y, z) : SK_PAL.steelDark(x, y, z)),
            'iron',
          );
        });
      }

      // 5-6. Turned-up steppe riding leather boots grounded y = 0..2 (`fur`, 1 draw each)
      for (const side of ['L', 'R']) {
        const s = side === 'L' ? -1 : 1;
        const lx = s < 0 ? -4 : 5;
        const loX = s < 0 ? -10 : 1;
        const hiX = s < 0 ? 0 : 11;
        part(`leg_${side}`, 'torso', [lx, 26, 0], [loX, 0, -6], [hiX, 31, 10], 'fur', ({ rod, box, ellipsoid }) => {
          rod(
            [
              [lx, 28.0, 0.0, 3.3],
              [lx + s * 0.4, 16.0, 0.0, 3.1],
              [lx + s * 0.6, 4.0, 0.5, 3.2],
            ],
            (x, y, z) => (z >= 1.5 ? SK_PAL.bootMid(x, y, z) : SK_PAL.bootDark(x, y, z)),
            'fur',
          );
          ellipsoid(lx + s * 0.4, 18.0, 0.6, 3.7, 2.0, 3.6, SK_PAL.sableLit, 'fur');
          box(lx - 3, 0, -4, lx + 3, 2, 5, SK_PAL.bootDark, 'fur');
          box(lx - 2, 0, 5, lx + 2, 2, 8, SK_PAL.bootMid, 'fur');
          box(lx - 2, 3, -3, lx + 2, 4, 4, SK_PAL.bootMid, 'fur');
        });
      }
    },
  });
}

export const STEPPE_ENTRY = buildGuardEntry({
  id: STEPPE_ID,
  name: '草原汗国绯旗枪卫',
  nameEn: 'Steppe Khanate Banner Lancer',
  lore: '草原游牧汗国的精锐护卫冠军，外披绯红与赭金刺绣战袍，胸覆层叠乌钢札甲，腰束鎏金汗国日纹宽带，头戴貂皮镶边尖钢盔并扬起飞动赤红马尾盔缨。',
  biomeId: 'steppe_grassland',
  polityId: 'neutral_steppe_nomad_khanate',
  subBiomes: ['steppe_grassland', 'highland_steppe', 'caravan_roads'],
  tier: 3,
  sizeTier: 'tall_khanate_champion',
  role: 'khanate_banner_lancer',
  voxelSizeMeters: SK_VS,
  bounds: SK_BOUNDS,
  sharedMaterialKeys: SK_MATS,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'npc', 'guard', 'lancer', 'steppe', 'khanate', 'friendly', 'biped', 'neutral_steppe_nomad_khanate', 'steppe_grassland'],
  combatStats: {
    level: 8,
    maxHp: 138,
    ac: 16,
    speed: 11.0,
    abilities: { STR: 15, DEX: 16, CON: 14, INT: 11, WIS: 13, CHA: 14 },
    actions: ['khanate_lance_charge', 'composite_bow_shot', 'banner_rally'],
    xpReward: 620,
  },
  sockets: [
    { socketId: 'head', parentBoneId: 'head', position: { x: 0, y: 0.25, z: 0.14 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
    { socketId: 'belt_boss', parentBoneId: 'torso', position: { x: 0, y: 0.01, z: 0.16 }, rotation: { x: 0, y: 0, z: 0, w: 1 }, scale: { x: 1, y: 1, z: 1 }, inheritScale: false },
  ],
  motionProfile: SK_MOTION_PROFILE,
  eyeProfile: SK_EYE_PROFILE,
  eyeSockets: SK_EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#261a14', eyelidHex: '#b57e58' },
    mouth: { bone: 'head', lipHex: '#946246', backingHex: '#2a160f' },
    overlays: { eyeGlow01: 0.15, eyeGlowHex: '#c98434' },
  },
  speciesTaxonomy: SK_SPECIES,
  variantMatrix: STEPPE_VARIANTS,
  iconRecipeCfg: { azimuthDeg: 32, elevationDeg: 18, primary: 'fabric', secondary: 'iron', fixed: 'brass' },
  buildVisual: buildSteppeKhanateBannerLancerVisual,
});
