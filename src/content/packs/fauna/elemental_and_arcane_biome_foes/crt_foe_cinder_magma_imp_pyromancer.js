/**
 * @file src/content/packs/fauna/elemental_and_arcane_biome_foes/crt_foe_cinder_magma_imp_pyromancer.js
 * Cinder Magma Imp Pyromancer (`crt_foe_cinder_magma_imp_pyromancer`).
 * Biome: `volcanic_ashfall`, Polity: `cinder_abyss`, Rarity: 2 (vs = 0.024m).
 *
 * Mischievous agile obsidian-charcoal volcanic imp spellcaster:
 * - Lithe crouched obsidian-slate torso (`stone`) adorned with an ornate bronze
 *   ritual torque collar (`brass`), tattered crimson ash-cloth sash (`fabric`),
 *   curled spaded volcanic tail, and blazing amber chest rune (`emissive_rune`).
 * - Expressive imp skull with swept horned brow (`stone` + bronze horn rings),
 *   long tapered pointed ears, flush brow ridge, and fiery golden eyes
 *   (`eye_cornea`, 4x2x2 even-bin symmetric).
 * - Clawed `arm_L` cupping a live ember-spark (`emissive_rune`), and clawed
 *   `arm_R` bearing an open-top twin-horn bronze brazier-staff cradling a tall
 *   blazing amber flame orb that reads cleanly at both LOD0 and LOD1.
 * - Agile crouched obsidian legs with notched clawed feet grounded 3 vox thick
 *   at `y = 0..2`, even-bin aligned (`X[-16..17]`) for 0.00% LOD0->LOD1 drift.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  FOE_BIPED_ACTIONS,
  buildElementalFoeEntry,
  buildElementalFoeRig,
  hash3,
  makeSymEyeSockets,
} from './elementalFoeRigKit.js';

export const ASSET_ID = 'crt_foe_cinder_magma_imp_pyromancer';
export const BIOME_ID = 'volcanic_ashfall';
export const POLITY_ID = 'cinder_abyss';
export const BELT_ID = 'volcanic_frontier';
export const VOXEL_SIZE_METERS = 0.024;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['stone', 'brass', 'fabric', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'volcanic_imp_pyromancer',
  archetype: 'horned_ember_caster',
  intelligenceTier: 'Instinct',
  dignityTier: 'CinderMagmaImpPyromancer',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: true,
  nightGlow: 0.98,
  moodTint: Object.freeze([1.0, 0.84, 0.16]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xInnerEven: 2,
  yEven: 40,
  zEven: 6,
  width: 4,
  height: 2,
  depth: 2,
  headPivotX: 0,
  headPivotY: 35,
  headPivotZ: 0,
  vs: VS,
  irisHex: '#ffd930',
  eyelidHex: '#463a47',
  pupilShape: 'Slit',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'nimble_stab',
  intelligenceTier: 'Instinct',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 1.48,
  sway: 0.044,
  lateral: 0.022,
  counter: 0.10,
  breathHz: 0.42,
  breath: 0.012,
  curiosity: 0.22,
  windup: 0.24,
  strike: 0.13,
  recovery: 0.28,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'cinder_magma_imp_caldera',
    look: Object.freeze({ form: 'caldera_ember', biome: BIOME_ID }),
    summaryZh: '烬渊熔岩小魔炎术师：黑曜炭岩躯体、弯角尖耳、青铜祭仪项圈与熔琥珀胸纹',
  }),
  Object.freeze({
    id: 'cinder_magma_imp_sulfur',
    look: Object.freeze({ form: 'sulfur_ash', biome: 'caldera_rim' }),
    summaryZh: '硫烟灰烬小魔术师：苍灰火山岩皮肤、赭黄破布腰带与硫磺金绿炎核',
  }),
]);

const P_CALDERA = Object.freeze({
  skinDeep: paint('ashlar', 0x261f2b, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  skinMid: paint('ashlar', 0x463a47, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  skinLit: paint('ashlar', 0x6b555c, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  skinEmber: paint('ashlar', 0x824438, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  bronzeDeep: paint('metal', 0x6e4720, { variance: 0.04 }),
  bronzeMid: paint('metal', 0xb87a30, { variance: 0.04 }),
  bronzeLit: paint('metal', 0xebb960, { variance: 0.03 }),
  sashDeep: paint('silk', 0x5c1a1a, { variance: 0.05 }),
  sashMid: paint('silk', 0x992a21, { variance: 0.05 }),
  sashLit: paint('silk', 0xd14c32, { variance: 0.04 }),
  glowDeep: 0xc93a08,
  glowMid: 0xff8c1a,
  glowCore: 0xfff5c0,
  eyeIris: 0xffd930,
  eyeLight: 0xfff69e,
  eyeDark: 0xb86606,
  eyePupil: 0x331104,
  eyeGlint: 0xffffff,
});

const P_SULFUR = Object.freeze({
  ...P_CALDERA,
  skinDeep: paint('ashlar', 0x33353b, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  skinMid: paint('ashlar', 0x54565e, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  skinLit: paint('ashlar', 0x7b7b80, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  skinEmber: paint('ashlar', 0x6d6a3c, { courseH: 2, blockW: 4, plane: 'xy', variance: 0.04 }),
  bronzeDeep: paint('metal', 0x5e4a2b, { variance: 0.04 }),
  bronzeMid: paint('metal', 0x967546, { variance: 0.04 }),
  bronzeLit: paint('metal', 0xc9a973, { variance: 0.03 }),
  sashDeep: paint('silk', 0x4d3c16, { variance: 0.05 }),
  sashMid: paint('silk', 0x876a22, { variance: 0.05 }),
  sashLit: paint('silk', 0xc29e38, { variance: 0.04 }),
  glowDeep: 0x698f06,
  glowMid: 0xc6e81e,
  glowCore: 0xf7ffbd,
  eyeIris: 0xdff536,
  eyeLight: 0xf8ffa6,
  eyeDark: 0x688506,
});

export function buildCinderMagmaImpPyromancerVisual(ctx = {}) {
  const form = ctx.look?.form || 'caldera_ember';
  const pal = form === 'sulfur_ash' ? P_SULFUR : P_CALDERA;

  return buildElementalFoeRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: FOE_BIPED_ACTIONS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    animCfg: { heaveMul: 0.36, speed: 3.15, swingMul: 1.12 },
    sculpt(part) {
      // 1. Torso: agile obsidian imp torso, ornate bronze ritual torque, crimson sash, amber chest rune & spaded tail (4 draws)
      part('torso', 'root', [0, 22, 0], [-14, 10, -20], [15, 38, 11], 'stone', ({ torsoLoft, box, rod, runeRing }) => {
        torsoLoft(
          [
            { y: 15, z: -0.5, rx: 6.2, rz: 4.8 },
            { y: 21, z: 0.0, rx: 5.4, rz: 4.4 },
            { y: 27, z: 0.6, rx: 7.4, rz: 5.2 },
            { y: 33, z: 0.8, rx: 8.6, rz: 5.8 },
            { y: 36, z: 0.5, rx: 5.8, rz: 4.6 },
          ],
          (x, y, z) => {
            if (hash3(x, y, z, 41) > 0.84 && y >= 22) return pal.skinEmber(x, y, z);
            if (z >= 4 || y >= 32) return pal.skinLit(x, y, z);
            return y % 4 === 0 ? pal.skinDeep(x, y, z) : pal.skinMid(x, y, z);
          },
          'stone',
          2.15,
        );

        box(-6, 13, -4, 7, 17, 4, pal.sashDeep, 'fabric');
        box(-7, 15, -5, 8, 18, 5, (x, y, z) => (
          y === 18 ? { color: pal.bronzeMid(x, y, z), mat: 'brass' } : pal.sashMid(x, y, z)
        ), 'fabric');
        box(-3, 10, 4, 4, 15, 6, (x, y, z) => (y <= 11 ? pal.sashLit(x, y, z) : pal.sashMid(x, y, z)), 'fabric');
        box(-3, 11, -6, 4, 15, -4, pal.sashDeep, 'fabric');
        box(-1, 15, 5, 2, 18, 7, pal.bronzeLit, 'brass');

        runeRing(0.5, 34.5, 0.5, 8.2, 5.2, 1.5, 'xz', (_x, _y, _z, ang) => (
          Math.cos(ang * 6) > 0.4 ? pal.bronzeLit : pal.bronzeMid
        ), 'brass');
        box(-1, 32, 6, 2, 35, 8, pal.bronzeLit, 'brass');
        for (const fy of [26, 30]) {
          box(-1, fy, -6, 2, fy + 2, -4, pal.bronzeMid, 'brass');
        }

        // Glowing amber chest rune sigil diamond (front & dorsal spine)
        for (let dy = -3; dy <= 3; dy += 1) {
          const w = Math.max(0, 3 - Math.abs(dy));
          if (w === 0) continue;
          box(0 - w + 1, 27 + dy, 4, 1 + w - 1, 27 + dy, 7, (_x, y, z) => (
            Math.abs(y - 27) <= 1 && z >= 6 ? pal.glowCore : (z >= 5 ? pal.glowMid : pal.glowDeep)
          ), 'emissive_rune');
        }
        box(-1, 23, -7, 2, 31, -4, (_x, y, z) => (
          y >= 25 && y <= 29 && z <= -6 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');

        // Mischievous curled spaded volcanic tail
        rod(
          [
            [0.5, 16.0, -4.0, 2.0],
            [0.5, 13.0, -10.0, 1.7],
            [0.5, 16.5, -15.5, 1.5],
            [0.5, 22.5, -17.5, 1.4],
            [0.5, 25.5, -14.5, 1.5],
          ],
          (_x, _y, _z, t) => (t > 0.72 ? pal.skinLit : pal.skinMid),
          'stone',
        );
        box(-1, 24, -16, 2, 27, -13, (_x, y, z) => (
          y >= 26 || z <= -15 ? pal.glowCore : pal.glowMid
        ), 'emissive_rune');
      });

      // 2. Head: obsidian imp skull, swept horns, pointed ears, flush brow & fiery golden eye_cornea (3 draws)
      part('head', 'torso', [0, 35, 0], [-14, 34, -8], [15, 55, 11], 'stone', ({ box, ellipsoid, rod, placeSymmetricCorneaEyes }) => {
        ellipsoid(0.5, 41.0, 1.5, 6.2, 6.0, 6.0, (x, y, z) => (
          z >= 4 || y >= 44 ? pal.skinLit(x, y, z) : pal.skinMid(x, y, z)
        ), 'stone');
        box(-4, 36, 4, 5, 39, 8, pal.skinMid, 'stone');
        box(-2, 36, 7, 3, 38, 9, pal.skinLit, 'stone');
        // Flush furrowed brow (`z <= 6` so eyes at `z = 6..7` gleam fiercely in LOD0 AND LOD1!)
        box(-6, 42, 4, 7, 44, 6, (x, y, z) => (
          y === 44 ? pal.skinLit(x, y, z) : pal.skinDeep(x, y, z)
        ), 'stone');
        box(0, 39, 6, 1, 43, 8, pal.skinLit, 'stone');
        box(-5, 40, 5, 6, 41, 5, pal.skinDeep, 'stone');

        for (const s of [-1, 1]) {
          rod(
            [
              [0.5 + s * 5.8, 40.5, 1.5, 2.1],
              [0.5 + s * 9.5, 42.5, -0.5, 1.7],
              [0.5 + s * 13.0, 44.5, -2.5, 1.2],
            ],
            (_x, _y, _z, t) => (t > 0.6 ? pal.skinEmber : pal.skinLit),
            'stone',
          );
          box(
            Math.round(0.5 + s * 9.0) - 1,
            41,
            -1,
            Math.round(0.5 + s * 9.0) + 1,
            43,
            1,
            pal.bronzeLit,
            'brass',
          );
          rod(
            [
              [0.5 + s * 3.8, 45.0, 3.5, 2.2],
              [0.5 + s * 6.5, 49.5, 1.0, 1.8],
              [0.5 + s * 8.0, 53.5, -2.5, 1.35],
              [0.5 + s * 6.5, 54.5, -5.0, 1.1],
            ],
            (_x, _y, _z, t) => (t > 0.55 ? pal.skinLit : pal.skinDeep),
            'stone',
          );
          box(
            Math.round(0.5 + s * 6.0) - 1,
            48,
            0,
            Math.round(0.5 + s * 6.0) + 1,
            50,
            2,
            pal.bronzeLit,
            'brass',
          );
        }

        placeSymmetricCorneaEyes({
          xInnerEven: 2,
          yEven: 40,
          zEven: 6,
          width: 4,
          height: 2,
          depth: 2,
          irisHex: pal.eyeIris,
          irisLightHex: pal.eyeLight,
          irisDarkHex: pal.eyeDark,
          pupilHex: pal.eyePupil,
          glintHex: pal.eyeGlint,
          mat: 'eye_luminous',
        });
      });

      // 3. Left arm: clawed obsidian arm cradling a live glowing ember spark (`minX = -16` even!)
      part('arm_L', 'torso', [-9, 31, 0], [-18, 16, -6], [-5, 35, 15], 'stone', ({ rod, box, ellipsoid }) => {
        rod(
          [
            [-8.5, 31.5, 0.5, 2.6],
            [-12.5, 25.5, 2.5, 2.3],
            [-14.0, 21.0, 7.0, 2.2],
          ],
          pal.skinMid,
          'stone',
        );
        box(-16, 18, 6, -11, 22, 11, pal.skinLit, 'stone');
        ellipsoid(-13.5, 24.5, 9.5, 2.4, 3.2, 2.4, (_x, y) => (
          y <= 24 ? pal.glowCore : (y <= 26 ? pal.glowMid : pal.glowDeep)
        ), 'emissive_rune');
      });

      // 4. Right arm: open-top twin-horn bronze brazier-staff with tall blazing amber orb (`maxX = 17` odd -> 0.00% X drift!)
      part('arm_R', 'torso', [10, 31, 0], [5, 8, -10], [19, 46, 29], 'stone', ({ rod, box, ellipsoid }) => {
        rod(
          [
            [9.5, 31.5, 0.5, 2.6],
            [13.5, 26.0, 2.8, 2.3],
            [14.0, 22.0, 7.5, 2.2],
          ],
          pal.skinMid,
          'stone',
        );
        box(12, 19, 6, 16, 24, 11, pal.skinLit, 'stone');
        // Bronze brazier-staff shaft running cleanly up into shallow saucer cup (`z = -4..21`)
        rod(
          [
            [14.0, 11.0, -4.5, 1.35],
            [14.0, 22.0, 8.5, 1.4],
            [14.0, 32.0, 21.0, 1.5],
          ],
          (_x, _y, _z, t) => (t > 0.7 ? pal.bronzeLit : pal.bronzeMid),
          'brass',
        );
        // Open shallow bronze saucer + twin lateral curved horns (maxZ = 25 odd -> 0.00% Z drift!)
        box(11, 30, 19, 17, 32, 25, pal.bronzeMid, 'brass');
        for (const s of [-1, 1]) {
          rod(
            [
              [14.0 + s * 2.5, 31.5, 22.0, 1.2],
              [14.0 + s * 3.0, 35.5, 22.0, 1.0],
            ],
            pal.bronzeLit,
            'brass',
          );
        }
        // Tall blazing open-air ember orb/flame crest (`y = 33..43`, unobstructed front/back/top!)
        ellipsoid(14.0, 37.5, 22.0, 3.1, 4.4, 3.1, (_x, y, z) => (
          y >= 35 && y <= 38 && Math.abs(z - 22) <= 2 ? pal.glowCore : (y >= 41 ? pal.glowDeep : pal.glowMid)
        ), 'emissive_rune');
        box(13, 42, 21, 15, 44, 23, pal.glowDeep, 'emissive_rune');
      });

      // 5-6. Agile crouched obsidian imp legs with notched clawed feet (`y = 0..2`, 3 vox thick!)
      for (const [legName, s] of [['leg_L', -1], ['leg_R', 1]]) {
        const cx = 0.5 + s * 4.5;
        const xLo = s < 0 ? -9 : 1;
        const xHi = s < 0 ? 0 : 10;
        part(legName, 'torso', [cx, 15, 0], [xLo, 0, -7], [xHi, 18, 10], 'stone', ({ rod, box }) => {
          rod(
            [
              [cx, 16.0, -0.5, 3.0],
              [cx + s * 0.5, 9.5, 2.5, 2.6],
              [cx + s * 0.5, 3.0, -1.0, 2.3],
            ],
            (_x, y) => (y % 4 === 0 ? pal.skinDeep : pal.skinMid),
            'stone',
          );
          const fcx = Math.round(cx + s * 0.5);
          // Grounded volcanic heel & instep
          box(fcx - 3, 0, -4, fcx + 2, 2, 3, (x, y, z) => (
            y === 0 ? pal.skinDeep(x, y, z) : pal.skinMid(x, y, z)
          ), 'stone');
          // Two separated forward volcanic claw-toes (`y = 0..2`)
          box(fcx - 3, 0, 3, fcx - 1, 2, 6, (x, y, z) => (
            z >= 5 ? pal.skinEmber(x, y, z) : pal.skinLit(x, y, z)
          ), 'stone');
          box(fcx + 1, 0, 3, fcx + 2, 2, 6, (x, y, z) => (
            z >= 5 ? pal.skinEmber(x, y, z) : pal.skinLit(x, y, z)
          ), 'stone');
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildElementalFoeEntry({
  id: ASSET_ID,
  name: '烬渊熔岩小魔炎术师',
  nameEn: 'Cinder Magma Imp Pyromancer',
  lore: '栖息于火山灰烬带的狡黠黑曜岩小魔术师。弯角与长尖耳间闪烁炽金兽瞳，颈戴青铜祭仪项圈，胸膛跃动琥珀熔纹，挥舞青铜火盆法杖抛掷余烬烈焰。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  belt: BELT_ID,
  subBiomes: ['volcanic_ashfall', 'cinder_charred_thicket', 'caldera_rim', 'obsidian_altar_camp'],
  elementalAffinity: 'fire_pyromancy',
  encounterTier: 'mid_skirmisher',
  tier: 2,
  rigCategory: 'biped',
  sizeTier: 'agile_imp_caster',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -0.408, y: 0, z: -0.528 }),
    max: Object.freeze({ x: 0.408, y: 1.344, z: 0.528 }),
  }),
  colliders: Object.freeze([
    Object.freeze({
      id: `col_${ASSET_ID}`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: ASSET_ID,
      floorId: 0,
      revision: 1,
      tag: 'cinder_magma_imp_pyromancer_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.41, y: 0, z: -0.53 }),
        max: Object.freeze({ x: 0.41, y: 1.35, z: 0.53 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 112,
  declaredVertices: 5600,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'combat_foe', 'elemental', 'imp', 'pyromancer', 'volcanic', 'fire', 'biped', BIOME_ID, POLITY_ID],
  discoveryMetaCfg: {
    rarityTier: 2,
    rewardCategory: 'skill_art',
    climateTags: ['volcanic', 'ashfall'],
    sourceEventTags: ['ashfall_ambush', 'caldera_ritual_patrol'],
  },
  combatStats: {
    level: 5,
    maxHp: 98,
    ac: 14,
    speed: 10.5,
    abilities: { STR: 9, DEX: 17, CON: 12, INT: 15, WIS: 12, CHA: 13 },
    actions: ['ember_bolt', 'brazier_flare', 'ash_skitter'],
    xpReward: 740,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.14, z: 0.16 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.12, y: 0.16, z: 0.52 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  availableActions: FOE_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#261f2b', eyelidHex: '#463a47' },
    mouth: { bone: 'head', lipHex: '#6b555c', backingHex: '#261f2b' },
    overlays: { eyeGlow01: 0.98, eyeGlowHex: '#ffd930' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'stone', secondary: 'brass', fixed: 'emissive_rune' },
  buildVisual: buildCinderMagmaImpPyromancerVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
