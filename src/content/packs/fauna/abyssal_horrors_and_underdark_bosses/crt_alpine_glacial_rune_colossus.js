/**
 * @file src/content/packs/fauna/abyssal_horrors_and_underdark_bosses/crt_alpine_glacial_rune_colossus.js
 * Alpine Glacial Rune Colossus (`crt_alpine_glacial_rune_colossus`).
 * Biome: `alpine_frost_ridge` (vs = 0.035m).
 *
 * Titanic frost-bound glacier titan boss (`biped`, 6 bones, 14 drawCalls):
 * - Deep sapphire-ice monolith torso (`ice`) armored in frosted alpine granite
 *   slabs (`stone`), draped with thick drift-snow shoulder mantles (`snow`),
 *   and inscribed with glowing pale-cyan Elder-Runes (`emissive_rune`).
 * - Towering jagged icicle shoulder crests & dorsal frost spires (`ice`).
 * - Frosted granite helm with tall glacial crown spikes, snow-mantled brow
 *   kept cleanly above visor line, hanging frostbeard icicles (`ice`), and
 *   symmetrical blazing glacial-blue eyes (`emissive_rune`, 4x2x4).
 * - Left forearm armored with frosted granite shield-spikes & ice blades;
 *   right forearm wields an Elder-Rune sapphire frost spire great-mace.
 * - Heavy frosted granite pillar legs grounded cleanly at `y = 0..2`.
 */

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  BOSS_BIPED_ACTIONS,
  DEFAULT_BOSS_BIPED_LIMITS,
  attachBipedBossMotion,
  buildAbyssalBossEntry,
  buildAbyssalBossRig,
  lerpHex,
  makeSymEyeSockets,
} from './abyssalBossRigKit.js';

export const ASSET_ID = 'crt_alpine_glacial_rune_colossus';
export const BIOME_ID = 'alpine_frost_ridge';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const VOXEL_SIZE_METERS = 0.035;
const VS = VOXEL_SIZE_METERS;

const MATERIAL_KEYS = Object.freeze(['ice', 'stone', 'snow', 'emissive_rune', 'eye_luminous']);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'glacial_elder_rune_titan',
  archetype: 'titanic_frost_colossus',
  intelligenceTier: 'Medium',
  dignityTier: 'FrostpeakDelveBoss',
});

export const EYE_PROFILE = Object.freeze({
  pupilShape: 'Slit',
  nocturnalDilate: false,
  nightGlow: 0.96,
  moodTint: Object.freeze([0.36, 0.88, 1.0]),
});

export const EYE_SOCKETS = makeSymEyeSockets({
  bone: 'head',
  xEven: 2,
  yEven: 62,
  zEven: 8,
  width: 4,
  height: 2,
  depth: 4,
  headPivotY: 60,
  headPivotZ: 2,
  vs: VS,
  irisHex: '#5ce1ff',
  eyelidHex: '#2f3f52',
  pupilShape: 'Slit',
  nocturnal: true,
});

export const MOTION_PROFILE = Object.freeze({
  archetype: 'biped',
  anatomicalPreset: 'humanoid',
  bendSign: 1,
  attackStyle: 'club_overhead',
  intelligenceTier: 'Medium',
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  idle: 'guard',
  strideHz: 0.64,
  sway: 0.032,
  lateral: 0.015,
  counter: 0.044,
  breathHz: 0.25,
  breath: 0.012,
  curiosity: 0.12,
  windup: 0.46,
  strike: 0.20,
  recovery: 0.50,
});

export const VARIANT_MATRIX = Object.freeze([
  Object.freeze({
    id: 'colossus_sapphire_elder',
    look: Object.freeze({ form: 'sapphire_elder', biome: BIOME_ID }),
    summaryZh: '霜峰玄冰符文巨像：深蓝宝石冰芯、覆雪花岗岩甲、冰棘肩峰与古青冰辉符文',
  }),
  Object.freeze({
    id: 'colossus_aurora_permafrost',
    look: Object.freeze({ form: 'aurora_permafrost', biome: 'glacier_alpine_tundra' }),
    summaryZh: '极光永冻符文巨像：幽青极光冰魄、暗灰冰岩装甲、翠白符印与寒霜冰眸',
  }),
]);

const P_SAPPHIRE = Object.freeze({
  iceDeep: paint('glaze', 0x163d6e, { variance: 0.05 }),
  iceMid: paint('glaze', 0x2b75b8, { variance: 0.05 }),
  iceLit: paint('glaze', 0x67b7eb, { variance: 0.04 }),
  iceTip: paint('glaze', 0xc2ecff, { variance: 0.03 }),
  stoneDeep: paint('ashlar', 0x2a3340, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  stoneMid: paint('ashlar', 0x4b5a6e, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  stoneLit: paint('ashlar', 0x7b8ea6, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  snowMid: paint('plaster', 0xd6e6f5, { variance: 0.03 }),
  snowLit: paint('plaster', 0xeef7ff, { variance: 0.02 }),
  runeDeep: 0x1a9be8,
  runeMid: 0x5ce1ff,
  runeCore: 0xe3fbff,
  eyePupil: 0x0b2a4a,
  frostHex: 0xcbe3f5,
  stoneLegHex: 0x425163,
});

const P_AURORA = Object.freeze({
  ...P_SAPPHIRE,
  iceDeep: paint('glaze', 0x124752, { variance: 0.05 }),
  iceMid: paint('glaze', 0x23828f, { variance: 0.05 }),
  iceLit: paint('glaze', 0x5ec9cc, { variance: 0.04 }),
  iceTip: paint('glaze', 0xbafaf2, { variance: 0.03 }),
  stoneMid: paint('ashlar', 0x3b4952, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.05 }),
  stoneLit: paint('ashlar', 0x697d87, { courseH: 3, blockW: 4, plane: 'xy', variance: 0.04 }),
  runeDeep: 0x17bf9b,
  runeMid: 0x66ffdc,
  runeCore: 0xe6fff9,
  eyePupil: 0x093836,
});

function isElderRune(x, y) {
  const dx = Math.abs(x - (-0.5));
  // Central chest diamond rune + vertical anchor line + horizontal sovereign bar
  const manhattan = dx + Math.abs(y - 44);
  if (manhattan >= 4.2 && manhattan <= 6.2) return true;
  if (dx <= 1.2 && y >= 33 && y <= 55) return true;
  if (Math.abs(y - 44) <= 1.0 && dx <= 8.5) return true;
  // Flanking chevron rune ribs
  if (y >= 38 && y <= 49 && Math.abs(dx - (51 - y) * 0.72) <= 1.15 && dx >= 6.5) return true;
  return false;
}

function buildGlacialColossusVisual(ctx = {}) {
  const form = ctx.look?.form || 'sapphire_elder';
  const pal = form === 'aurora_permafrost' ? P_AURORA : P_SAPPHIRE;
  const HC = -0.5;

  return buildAbyssalBossRig({
    id: ASSET_ID,
    voxelSizeMeters: VS,
    archetype: 'biped',
    ctx,
    motionProfile: MOTION_PROFILE,
    availableActions: BOSS_BIPED_ACTIONS,
    limits: DEFAULT_BOSS_BIPED_LIMITS,
    materialKeys: MATERIAL_KEYS,
    eyeSockets: EYE_SOCKETS,
    speciesTaxonomy: SPECIES_TAXONOMY,
    postComplete: (handle) => attachBipedBossMotion(handle, VS, { heaveMul: 0.25, speed: 1.55, swingMul: 0.94 }),
    sculpt(part) {
      // 1. Torso: sapphire-ice monolith + frosted granite slabs + thick snow shoulder mantle + icicle crests + Elder-Runes (4 draws)
      part('torso', 'root', [0, 36, 0], [-30, 16, -20], [30, 80, 20], 'stone', ({ torsoLoft, box, ellipsoid, crystalShard }) => {
        torsoLoft(
          [
            { y: 20, cx: HC, cz: 0, rx: 11.4, rzF: 8.6, rzB: 8.8, p: 2.8 },
            { y: 31, cx: HC, cz: 0, rx: 11.8, rzF: 9.0, rzB: 9.2, p: 2.9 },
            { y: 44, cx: HC, cz: 0.5, rx: 16.5, rzF: 11.4, rzB: 11.2, p: 3.1 },
            { y: 55, cx: HC, cz: 0.5, rx: 18.2, rzF: 12.2, rzB: 12.0, p: 3.2 },
            { y: 61, cx: HC, cz: 0.8, rx: 11.8, rzF: 9.2, rzB: 9.6, p: 2.9 },
          ],
          (x, y, z, nx, nz) => {
            // Glowing pale-cyan Elder-Runes inscribed across breastplate and back
            if (nz > 0.78 && isElderRune(x, y)) {
              return { color: Math.abs(x - HC) < 1.5 ? pal.runeCore : pal.runeMid, mat: 'emissive_rune' };
            }
            if (nz < -0.78 && isElderRune(x, y)) {
              return { color: pal.runeMid, mat: 'emissive_rune' };
            }
            // Exposed deep sapphire-ice crystal core peeking through carved granite harness
            if (Math.abs(nx) < 0.42 && y >= 37 && y <= 52 && Math.abs(nz) > 0.65) {
              return { color: y >= 45 ? pal.iceLit(x, y, z) : pal.iceMid(x, y, z), mat: 'ice' };
            }
            // Thick drift snow cap on flat horizontal shoulder ledges
            if (y >= 56 && Math.abs(nx) > 0.48) {
              return { color: pal.snowLit(x, y, z), mat: 'snow' };
            }
            return { color: y >= 50 || Math.abs(nx) > 0.82 ? pal.stoneLit(x, y, z) : y <= 28 ? pal.stoneDeep(x, y, z) : pal.stoneMid(x, y, z), mat: 'stone' };
          },
          'stone',
        );

        // Armored granite waist belt tassets with ice-edged plates
        for (const s of [-1, 1]) {
          box(s < 0 ? -13 : 4, 18, 7, s < 0 ? -3 : 12, 29, 10, pal.stoneMid, 'stone');
          box(s < 0 ? -13 : 4, 17, 7, s < 0 ? -3 : 12, 19, 10, pal.iceLit, 'ice');
        }
        // Central belt glacier slab
        box(-4, 17, 8, 3, 29, 11, pal.stoneLit, 'stone');
        box(-1, 21, 11, 0, 25, 11, pal.runeCore, 'emissive_rune');

        // Thick sculpted alpine drift-snow shoulder mantle (`snow`)
        for (const s of [-1, 1]) {
          ellipsoid(HC + s * 15.6, 56.5, 0.5, 6.8, 3.6, 9.8, (x, y, z) => (
            y >= 57.5 ? pal.snowLit(x, y, z) : pal.snowMid(x, y, z)
          ), 'snow');
        }
        ellipsoid(HC, 59.5, -5.8, 12.2, 3.2, 6.4, (x, y, z) => (y >= 60.5 ? pal.snowLit(x, y, z) : pal.snowMid(x, y, z)), 'snow');

        // Towering jagged icicle shoulder crests & dorsal frost stalagmites (`ice`)
        for (const s of [-1, 1]) {
          crystalShard(HC + s * 14.5, 55.0, 0.0, HC + s * 26.5, 76.5, -2.5, 3.8, 0.9, (_x, _y, _z, t) => (
            t > 0.72 ? pal.iceTip : t > 0.42 ? pal.iceLit : t > 0.16 ? pal.iceMid : pal.iceDeep
          ), 'ice');
          crystalShard(HC + s * 17.5, 53.5, 4.0, HC + s * 27.2, 67.0, 7.5, 2.8, 0.8, (_x, _y, _z, t) => (
            t > 0.65 ? pal.iceTip : pal.iceMid
          ), 'ice');
          crystalShard(HC + s * 15.0, 54.0, -5.5, HC + s * 23.0, 70.0, -13.5, 2.9, 0.8, (_x, _y, _z, t) => (
            t > 0.65 ? pal.iceTip : pal.iceDeep
          ), 'ice');
          // Dorsal back glacier spears
          crystalShard(HC + s * 7.5, 52.0, -10.5, HC + s * 10.5, 74.0, -17.0, 3.2, 0.85, (_x, _y, _z, t) => (
            t > 0.68 ? pal.iceTip : pal.iceMid
          ), 'ice');
        }
        crystalShard(HC, 52.0, -11.2, HC, 78.0, -15.5, 3.0, 0.8, (_x, _y, _z, t) => (
          t > 0.70 ? pal.iceTip : pal.iceLit
        ), 'ice');
      });

      // 2. Head: frosted granite helm + snow-mantled brow + sapphire ice crown & frostbeard icicles + glacial-blue eyes (4 draws)
      part('head', 'torso', [0, 60, 2], [-14, 53, -10], [14, 88, 16], 'stone', ({ box, ellipsoid, crystalShard, placeSymmetricEyePair }) => {
        // Thick frosted granite neck & monolith helm
        box(-5, 56, -3, 4, 61, 6, pal.stoneDeep, 'stone');
        box(-7, 60, -5, 6, 74, 10, (x, y, z) => (
          y >= 72 ? pal.stoneLit(x, y, z) : y <= 62 ? pal.stoneDeep(x, y, z) : pal.stoneMid(x, y, z)
        ), 'stone');
        // Recessed cheek/jaw visor guards leaving eyes wide open at z = 8..11
        box(-7, 60, 9, -7, 67, 11, pal.stoneLit, 'stone');
        box(6, 60, 9, 6, 67, 11, pal.stoneLit, 'stone');
        box(-6, 59, 9, 5, 61, 11, pal.stoneDeep, 'stone');

        // Snow-mantled brow ridge perched cleanly above y = 67 (zero eye occlusion!)
        ellipsoid(HC, 72.5, 4.5, 8.6, 3.2, 8.8, (x, y, z) => (y >= 73.5 ? pal.snowLit(x, y, z) : pal.snowMid(x, y, z)), 'snow');
        box(-7, 68, 8, 6, 70, 11, pal.snowMid, 'snow');

        // Symmetrical blazing glacial-blue eyes (`emissive_rune`, 4x2x4, even-aligned!)
        placeSymmetricEyePair({
          xEven: 2,
          yEven: 62,
          zEven: 8,
          width: 4,
          height: 2,
          depth: 4,
          face: 'z',
          mirrorAroundHalf: true,
          irisHex: pal.runeMid,
          pupilHex: pal.eyePupil,
          glintHex: pal.runeCore,
          mat: 'eye_luminous',
        });

        // Tall sapphire-ice glacial crown spires rising from helm top (`ice`)
        crystalShard(HC, 74.0, 2.0, HC, 86.2, -1.5, 2.4, 0.75, (_x, _y, _z, t) => (t > 0.65 ? pal.iceTip : pal.iceLit), 'ice');
        for (const s of [-1, 1]) {
          crystalShard(HC + s * 5.2, 72.0, 2.0, HC + s * 10.6, 83.2, -3.0, 2.2, 0.7, (_x, _y, _z, t) => (t > 0.65 ? pal.iceTip : pal.iceMid), 'ice');
          // Hanging frostbeard icicles flanking chin (`ice`)
          crystalShard(HC + s * 3.8, 60.0, 10.5, HC + s * 4.4, 54.0, 11.2, 1.4, 0.65, (_x, _y, _z, t) => (t > 0.6 ? pal.iceTip : pal.iceLit), 'ice');
        }
        crystalShard(HC, 59.5, 11.0, HC, 53.6, 11.6, 1.6, 0.65, (_x, _y, _z, t) => (t > 0.6 ? pal.iceTip : pal.iceLit), 'ice');
      });

      // 3. Left arm: frosted granite siege-fist armored with jagged sapphire-ice blades (2 draws: stone, ice)
      part('arm_L', 'torso', [-17, 50, 0], [-32, 16, -12], [-12, 60, 16], 'stone', ({ rod, box, crystalShard }) => {
        rod(
          [
            [-16.5, 50.0, 0.0, 4.8, 4.8, 4.8],
            [-22.5, 39.0, 1.5, 4.5, 4.4, 4.5],
            [-24.0, 28.0, 4.5, 5.4, 5.0, 5.2],
            [-23.0, 20.5, 6.2, 5.2, 4.6, 5.2],
          ],
          (x, y, z) => (y >= 34 ? pal.stoneMid(x, y, z) : pal.stoneLit(x, y, z)),
          'stone',
        );
        box(-28, 17, 2, -18, 22, 10, pal.stoneDeep, 'stone');
        // Swept sapphire-ice elbow blade & knuckle stalactites (`ice`)
        crystalShard(-26.5, 35.0, 2.0, -30.2, 50.5, -5.0, 3.2, 0.8, (_x, _y, _z, t) => (t > 0.65 ? pal.iceTip : pal.iceLit), 'ice');
        crystalShard(-27.0, 29.0, 6.0, -29.5, 17.5, 12.0, 2.8, 0.75, (_x, _y, _z, t) => (t > 0.65 ? pal.iceTip : pal.iceMid), 'ice');
      });

      // 4. Right arm: glacier fist wielding an Elder-Rune sapphire frost spire great-mace (2 draws: ice, emissive_rune)
      part('arm_R', 'torso', [17, 50, 0], [12, 10, -12], [32, 68, 24], 'ice', ({ rod, crystalShard, box }) => {
        rod(
          [
            [16.5, 50.0, 0.0, 4.8, 4.8, 4.8],
            [22.5, 39.0, 2.0, 4.6, 4.5, 4.6],
            [24.0, 28.5, 6.0, 5.4, 5.0, 5.4],
            [23.0, 20.5, 8.2, 5.2, 4.6, 5.2],
          ],
          (x, y, z) => (y >= 38 ? pal.iceDeep(x, y, z) : y >= 26 ? pal.iceMid(x, y, z) : pal.iceLit(x, y, z)),
          'ice',
        );
        // Massive jagged sapphire-ice glacier-mace head extending forward & upward from fist
        box(18, 16, 4, 28, 24, 14, pal.iceDeep, 'ice');
        crystalShard(24.0, 22.0, 12.0, 26.5, 12.0, 22.0, 3.2, 0.85, (_x, _y, _z, t) => (t > 0.68 ? pal.iceTip : pal.iceLit), 'ice');
        crystalShard(24.5, 25.0, 9.0, 28.5, 40.5, 14.0, 3.0, 0.85, (_x, _y, _z, t) => (t > 0.68 ? pal.iceTip : pal.iceMid), 'ice');
        // Glowing Elder-Rune frost core bands inlaid along mace head & shaft (`emissive_rune`)
        box(19, 19, 14, 27, 21, 14, pal.runeCore, 'emissive_rune');
        box(25, 29, 10, 27, 34, 13, pal.runeMid, 'emissive_rune');
      });

      // 5 & 6. Heavy frosted-granite titan pillar legs grounded solidly at y = 0..2 (1 draw each: stone with frost/snow tinting)
      for (const s of [-1, 1]) {
        const side = s < 0 ? 'L' : 'R';
        const lx0 = s < 0 ? -20 : 2;
        const lx1 = s < 0 ? -2 : 20;
        const px = s * 9;
        part(`leg_${side}`, 'torso', [px, 24, 0], [lx0, 0, -10], [lx1, 30, 14], 'stone', ({ box, rod }) => {
          rod(
            [
              [px, 27.5, 0.0, 5.6, 4.6, 5.4],
              [px + s * 0.8, 15.0, 0.4, 5.2, 4.4, 5.2],
              [px + s * 1.0, 5.2, 0.8, 5.8, 4.0, 5.6],
            ],
            (x, y, z) => (
              y >= 16 && y <= 19
                ? pal.frostHex
                : y >= 19
                  ? pal.stoneMid(x, y, z)
                  : lerpHex(0x2a3340, pal.stoneLegHex, y / 16)
            ),
            'stone',
          );
          // Broad stepped snow-dusted granite armored foot with carved toe-plates grounded solidly at y = 0..3
          box(Math.round(px - 5.5), 0, -6, Math.round(px + 5.5), 3, 7, (x, y, z) => (
            y >= 3 ? pal.frostHex : y === 2 ? pal.stoneLit(x, y, z) : pal.stoneDeep(x, y, z)
          ), 'stone');
          for (const dx of [-3, 0, 3]) {
            box(Math.round(px + dx - 1), 0, 7, Math.round(px + dx + 1), 2, 9, (x, y, z) => (
              y >= 2 ? pal.frostHex : pal.stoneLit(x, y, z)
            ), 'stone');
          }
        });
      }
    },
  });
}

export const ASSET_ENTRY = buildAbyssalBossEntry({
  id: ASSET_ID,
  name: '霜峰玄冰符文巨像',
  nameEn: 'Alpine Glacial Rune Colossus',
  lore: '沉眠于极寒冰脊圣殿的远古符文泰坦。深蓝宝石冰芯被覆雪花岗岩巨甲紧紧锁护，双肩擎起锯齿冰峰，胸前与面甲铭刻的古青冰辉符文在暴风雪中熠熠生辉。',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  subBiomes: ['alpine_frost_ridge', 'glacier_alpine_tundra'],
  tier: 5,
  rigCategory: 'biped',
  sizeTier: 'colossal_glacial_boss',
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -1.085, y: 0, z: -0.735 }),
    max: Object.freeze({ x: 1.085, y: 3.08, z: 0.735 }),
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
      tag: 'glacial_rune_colossus_hitbox',
      bounds: Object.freeze({
        min: Object.freeze({ x: -1.085, y: 0, z: -0.735 }),
        max: Object.freeze({ x: 1.085, y: 3.08, z: 0.735 }),
      }),
    }),
  ]),
  sharedMaterialKeys: MATERIAL_KEYS,
  declaredPrimitives: 120,
  declaredVertices: 5950,
  declaredDrawCalls: 3,
  liveRigDrawCalls: 14,
  tags: ['fauna', 'boss', 'delve_boss', 'alpine', 'glacial', 'rune', 'colossus', 'biped', BIOME_ID],
  combatStats: {
    level: 16,
    maxHp: 820,
    ac: 20,
    speed: 8.0,
    abilities: { STR: 26, DEX: 8, CON: 26, INT: 10, WIS: 14, CHA: 10 },
    actions: ['glacier_mace_quake', 'permafrost_rune_surge', 'avalanche_stomp'],
    xpReward: 5800,
  },
  sockets: Object.freeze([
    Object.freeze({ socketId: 'head', parentBoneId: 'head', position: Object.freeze({ x: 0, y: 0.60, z: 0.14 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
    Object.freeze({ socketId: 'weapon_R', parentBoneId: 'arm_R', position: Object.freeze({ x: 0.30, y: -0.60, z: 0.48 }), rotation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }), scale: Object.freeze({ x: 1, y: 1, z: 1 }), inheritScale: false }),
  ]),
  motionProfile: MOTION_PROFILE,
  motionFit: null,
  availableActions: BOSS_BIPED_ACTIONS,
  eyeProfile: EYE_PROFILE,
  eyeSockets: EYE_SOCKETS,
  expressionSpecCfg: {
    eyelids: { eyeWidthV: 4, eyeHeightV: 2, lashHex: '#2a3340', eyelidHex: '#4b5a6e' },
    mouth: { bone: 'head', lipHex: '#2b75b8', backingHex: '#163d6e' },
    overlays: { eyeGlow01: 0.96, eyeGlowHex: '#5ce1ff' },
  },
  speciesTaxonomy: SPECIES_TAXONOMY,
  variantMatrix: VARIANT_MATRIX,
  discoveryMetaCfg: { rewardCategory: 'armor_relic' },
  iconRecipeCfg: { azimuthDeg: 34, elevationDeg: 18, primary: 'ice', secondary: 'stone', fixed: 'emissive_rune' },
  buildVisual: buildGlacialColossusVisual,
});

export const buildVisual = ASSET_ENTRY.buildVisual;
export const build = ASSET_ENTRY.build;
export const buildAtomicBuffers = ASSET_ENTRY.buildAtomicBuffers;
export default ASSET_ENTRY;
