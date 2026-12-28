/**
 * @file src/content/packs/weapons_tools/regional_ranged_and_siege_arms/index.js
 * Standalone Cultural Regional Ranged & Siege Arms Pack: pack_regional_ranged_and_siege_arms
 * 6 museum-grade micro-voxel regional ranged weapons spanning:
 *   concord_emerald_bough, commonwealth_copperanvil, neutral_steppe_nomad_khanate,
 *   black_sail_brotherhood, underdark_drow_enclave, and marches_ironthorn.
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials, zero static fluids,
 * zero dropped/floating voxels at LOD0 and LOD1, and compatible with AssetPackContract,
 * PackLoader, build-full-catalog-registry, and round5-armory classifyArmoryEntry().
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildWeaponAttachmentAndSockets,
  createWeaponIconRecipe,
  createWeaponVoxelBudget,
} from '../rigAndSocketHelpers.js';
import { NINE_CANONICAL_POLITY_IDS } from '../mh_monster_forged_gear/monsterForgeHelpers.js';
import {
  buildWeaponHandle,
  computeOccupiedGridBounds,
  countConnectedComponents,
  finalizeWeaponGrid,
} from '../monster_race_arsenal/sculptHelpers.js';
import { RANGED_BUILDERS_A } from './rangedA.js';
import { RANGED_BUILDERS_B } from './rangedB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_regional_ranged_and_siege_arms';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const RANGED_FACTION_LINKS = Object.freeze({
  rng_silverwoods_starbough_longbow: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'elven_recurve_longbow',
    weaponClass: 'bow',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'silverwoods_starbough_ranger',
    roleSummary: 'Elven carved silver-birch and gilded-horn recurve longbow with emerald leaf-vine inlay, 2-vox taut moon-silk bowstring, and glowing moon-rune nock accents.',
  }),
  rng_copperanvil_geared_heavy_arbalest: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'siege_crank_arbalest',
    weaponClass: 'crossbow',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'copperanvil_wall_arbalestier',
    roleSummary: 'Dwarven riveted steel-prod and brass crank-winch heavy crossbow with carved walnut stock, iron stirrup, slotted bolt rail, and glowing amber sight bead.',
  }),
  rng_steppe_composite_horse_bow: Object.freeze({
    faction: 'neutral_steppe_nomad_khanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'steppe',
    role: 'mounted_composite_bow',
    weaponClass: 'bow',
    handedness: 'two_hand',
    tier: 'T2',
    recommendedBearer: 'steppe_khanate_horse_archer',
    roleSummary: 'Steppe Nomad deeply reflexed horn-and-sinew composite horse-archer bow wrapped in crimson stitched leather, gilded siyah tips, and 2-vox taut braided silk string.',
  }),
  rng_blacksail_flintlock_boarding_blunderbuss: Object.freeze({
    faction: 'black_sail_brotherhood',
    polityId: 'kingdom_greyharbor_south',
    region: 'blacksail',
    role: 'boarding_flintlock_blunderbuss',
    weaponClass: 'firearm',
    handedness: 'two_hand',
    tier: 'T2',
    recommendedBearer: 'blacksail_quarterdeck_gunner',
    roleSummary: 'Black Sail flared brass-bell barrel and carved shipwreck-oak boarding blunderbuss with forged-steel flintlock hammer, brass trigger guard, and raised anchor inlay.',
  }),
  rng_drow_hand_spider_crossbow: Object.freeze({
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    role: 'underdark_repeating_hand_crossbow',
    weaponClass: 'hand_crossbow',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'drow_shadow_assassin',
    roleSummary: 'Underdark compact obsidian-and-wrought-silver Drow twin-prod repeating hand crossbow with carved spider-claw prod tips and glowing violet venom-bolt groove.',
  }),
  rng_ironthorn_barbed_frost_javelin: Object.freeze({
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    role: 'alpine_barbed_war_javelin',
    weaponClass: 'javelin',
    handedness: 'two_hand',
    tier: 'T2',
    recommendedBearer: 'ironthorn_glacier_skirmisher',
    roleSummary: 'Alpine Ironthorn forged-iron and ash-shaft heavy war javelin with serrated translucent-glaze glacial frost spearhead, braided leather throwing wrap, and glowing cyan rune collar.',
  }),
});

export const REGIONAL_RANGED_SPECS = Object.freeze([
  // 1. Silverwoods Starbough Longbow (concord_emerald_bough, T3, vs=0.014m)
  {
    id: 'rng_silverwoods_starbough_longbow',
    name: '银林星枝月纹长弓',
    nameEn: 'Silverwoods Starbough Moon-Rune Longbow',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T3',
    weaponClass: 'bow',
    kind: 'bow',
    combat_set: 'bow_ranged',
    hand: 'two',
    primary_side: 'left',
    handedness: 'two_hand',
    muzzleDir: [0, 0, 1],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.032,
    azimuthDeg: 42,
    elevationDeg: 18,
    lore: '翠枝协约银林神射手所持的反曲长弓，以银桦心材与鎏金灵角层压成弧，弓背盘绕碧玉叶藤纹饰，双股月蚕丝弦紧绷两端，弓梢星月符文在林雾中微泛寒辉。',
    tags: [
      'weapon',
      'bow',
      'longbow',
      'ranged',
      'two_handed',
      'silverwoods',
      'emerald_bough',
      'elf',
      'tier_3',
      'regional_ranged_and_siege_arms',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.02, y: 0.06, z: -0.18 },
    stowEuler: [0, 1.570796, 0.42],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_CENTER'],
    primaryActionId: 'regional_longbow_draw',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'longbow',
      handedness: 'two_handed',
      damageDice: '1d8+2',
      damageType: 'piercing',
      rangeMeters: 90,
      enchantmentBonus: 2,
      buyPrice: 460,
      sellPrice: 230,
      weightKg: 1.15,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '嵌碧叶金藤与发光弓梢的银木长弓',
      passivePowers: ['月纹弓梢稳固远射箭道减少侧风偏转', '银桦叠角弓臂赋予极快蓄力回弹'],
      inscriptionZh: '银枝引弦，星月穿云',
    },
  },

  // 2. Copperanvil Geared Heavy Arbalest (commonwealth_copperanvil, T3, vs=0.014m)
  {
    id: 'rng_copperanvil_geared_heavy_arbalest',
    name: '铜砧齿轮绞盘重弩',
    nameEn: 'Copperanvil Geared Crank-Winch Heavy Arbalest',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T3',
    weaponClass: 'crossbow',
    kind: 'crossbow',
    combat_set: 'bow_ranged',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    muzzleDir: [0, 0, 1],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.038,
    azimuthDeg: 38,
    elevationDeg: 22,
    lore: '铜砧联邦城垛守备军列装的齿轮绞盘重型攻城弩，精雕胡桃木弩托配双侧黄铜齿盘与摇柄绞盘，厚锻双层钢弓片以铆钉固定，前设熟铁踏镫与发光琥珀照准珠。',
    tags: [
      'weapon',
      'crossbow',
      'arbalest',
      'ranged',
      'siege',
      'two_handed',
      'copperanvil',
      'dwarf',
      'tier_3',
      'regional_ranged_and_siege_arms',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0, y: 0.05, z: -0.2 },
    stowEuler: [0.35, 3.141593, 0.25],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'regional_arbalest_fire',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'heavy_crossbow',
      handedness: 'two_handed',
      damageDice: '1d12+2',
      damageType: 'piercing',
      rangeMeters: 100,
      enchantmentBonus: 2,
      buyPrice: 540,
      sellPrice: 270,
      weightKg: 6.8,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带黄铜摇柄齿轮与铁踏镫的厚钢重弩',
      passivePowers: ['双侧齿盘绞盘显著提升破甲弩弦张力', '琥珀照准珠辅助昏暗城垛精确狙击'],
      inscriptionZh: '齿轮鸣响，钢矢裂甲',
    },
  },

  // 3. Steppe Composite Horse Bow (neutral_steppe_nomad_khanate, T2, vs=0.012m)
  {
    id: 'rng_steppe_composite_horse_bow',
    name: '草原汗庭红革复合骑弓',
    nameEn: 'Steppe Khanate Crimson Composite Horse Bow',
    faction: 'neutral_steppe_nomad_khanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'steppe',
    race: 'steppe_nomad',
    tier: 'T2',
    weaponClass: 'bow',
    kind: 'bow',
    combat_set: 'bow_ranged',
    hand: 'two',
    primary_side: 'left',
    handedness: 'two_hand',
    muzzleDir: [0, 0, 1],
    voxelSizeMeters: 0.012,
    gripDiameterMeters: 0.032,
    azimuthDeg: 40,
    elevationDeg: 18,
    lore: '草原汗庭骑射手随身携带的大反曲筋角复合短弓，内腹贴合乌黑水牛角片，外背涂饰朱漆金纹牛筋，握把缠绕绯红缝线熟革，硬质鎏金弓弰大幅前折后撇以利马背速射。',
    tags: [
      'weapon',
      'bow',
      'horse_bow',
      'shortbow',
      'ranged',
      'two_handed',
      'steppe',
      'khanate',
      'tier_2',
      'regional_ranged_and_siege_arms',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.04, z: -0.08 },
    stowEuler: [0.22, -1.570796, 0.35],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L', 'HAND_R'],
    primaryActionId: 'regional_horsebow_snap_shot',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'shortbow',
      handedness: 'two_handed',
      damageDice: '1d8',
      damageType: 'piercing',
      rangeMeters: 65,
      enchantmentBonus: 1,
      buyPrice: 240,
      sellPrice: 120,
      weightKg: 0.95,
      requiredGuildPlateRank: 'D',
      appraisalDc: 13,
      maskedNameZh: '朱革缝把鎏金弯弰的角木骑弓',
      passivePowers: ['紧凑反曲弓臂便于疾驰鞍上转身连射', '马尾护弦绒球削减放箭啸声'],
      inscriptionZh: '金弰驰风，连矢贯穹',
    },
  },

  // 4. Blacksail Flintlock Boarding Blunderbuss (black_sail_brotherhood, T2, vs=0.012m)
  {
    id: 'rng_blacksail_flintlock_boarding_blunderbuss',
    name: '黑帆喇叭口燧发跳帮铳',
    nameEn: 'Blacksail Flintlock Boarding Blunderbuss',
    faction: 'black_sail_brotherhood',
    polityId: 'kingdom_greyharbor_south',
    region: 'blacksail',
    race: 'pirate',
    tier: 'T2',
    weaponClass: 'firearm',
    // Note: round5-armory.mjs does not yet define a dedicated 'firearm'/'blunderbuss' class,
    // so tags include 'crossbow' for clean ranged armory routing while weaponMeta.weaponClass
    // stays strictly 'firearm' and equipmentMeta.itemClass stays 'blunderbuss'.
    kind: 'crossbow',
    combat_set: 'bow_ranged',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    muzzleDir: [0, 0, 1],
    voxelSizeMeters: 0.012,
    gripDiameterMeters: 0.036,
    azimuthDeg: 36,
    elevationDeg: 20,
    lore: '黑帆兄弟会甲板跳帮战的威慑利器，厚重黄铜喇叭口炮管配沉船橡木船舵托，枪托双侧浮铸黄铜海锚徽记，右设锻钢燧石击锤与火药池，下附黄铜护弓与旋轴支脚。',
    tags: [
      'weapon',
      'firearm',
      'blunderbuss',
      'flintlock',
      'crossbow',
      'ranged',
      'two_handed',
      'blacksail',
      'pirate',
      'tier_2',
      'regional_ranged_and_siege_arms',
    ],
    stowSocket: 'back.low',
    stowPos: { x: 0.04, y: 0.02, z: -0.17 },
    stowEuler: [0.25, 3.141593, 0.45],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L'],
    primaryActionId: 'regional_blunderbuss_blast',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'blunderbuss',
      handedness: 'two_handed',
      damageDice: '2d6',
      damageType: 'piercing',
      rangeMeters: 22,
      enchantmentBonus: 1,
      buyPrice: 285,
      sellPrice: 142,
      weightKg: 3.9,
      requiredGuildPlateRank: 'D',
      appraisalDc: 14,
      maskedNameZh: '黄铜喇叭口嵌船锚徽记的燧发短铳',
      passivePowers: ['外扩铜口散射铁砂横扫甲板狭道', '盐渍沉船橡木托柄可兼作近身锤击'],
      inscriptionZh: '铜口鸣雷，浪潮避锋',
    },
  },

  // 5. Drow Hand Spider Crossbow (underdark_drow_enclave, T3, vs=0.012m)
  {
    id: 'rng_drow_hand_spider_crossbow',
    name: '幽夜黑曜蛛爪连发手弩',
    nameEn: 'Drow Obsidian Twin-Prod Spider Hand Crossbow',
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    race: 'drow',
    tier: 'T3',
    weaponClass: 'hand_crossbow',
    kind: 'crossbow',
    combat_set: 'bow_ranged',
    hand: 'two',
    primary_side: 'right',
    handedness: 'one_hand',
    muzzleDir: [0, 0, 1],
    voxelSizeMeters: 0.012,
    gripDiameterMeters: 0.032,
    azimuthDeg: 38,
    elevationDeg: 24,
    lore: '幽暗地域黑暗精灵刺客秘制的双层弓臂连发手弩，曜石甲壳枪身包覆熟银蛛肋框架，双层反曲弓梢雕成锋利蛛爪，顶部设连发箭匣，中央毒槽流淌幽紫魔导符光。',
    tags: [
      'weapon',
      'crossbow',
      'hand_crossbow',
      'repeating_crossbow',
      'ranged',
      'underdark',
      'drow',
      'tier_3',
      'regional_ranged_and_siege_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.17, y: 0.0, z: 0.02 },
    stowEuler: [0.15, 1.570796, -0.18],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'regional_hand_crossbow_burst',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'hand_crossbow',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'piercing',
      rangeMeters: 35,
      enchantmentBonus: 2,
      buyPrice: 490,
      sellPrice: 245,
      weightKg: 1.45,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带紫光毒槽与双层蛛爪臂的黑银手弩',
      passivePowers: ['双层叠片弓臂保持紧凑尺幅同时提升射速', '幽紫符文导槽可浸染并稳固淬毒短矢'],
      inscriptionZh: '双爪织暗，紫槽饮锋',
    },
  },

  // 6. Ironthorn Barbed Frost Javelin (marches_ironthorn, T2, vs=0.014m)
  {
    id: 'rng_ironthorn_barbed_frost_javelin',
    name: '铁棘冰晶倒刺重标枪',
    nameEn: 'Ironthorn Barbed Glacial-Frost War Javelin',
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    race: 'human',
    tier: 'T2',
    weaponClass: 'javelin',
    // Note: round5-armory.mjs does not yet define a dedicated 'javelin' class,
    // so tags include 'spear' for clean polearm/spear armory routing while
    // weaponMeta.weaponClass stays strictly 'javelin' and equipmentMeta.itemClass stays 'javelin'.
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    muzzleDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.036,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '铁棘边塞高原猎手与雪堡卫戍常用的重型投掷标枪，白蜡木长杆配锻铁箍环与编织熟革掷握缠带，枪颈嵌有冰青色符文环箍，锯齿状冰釉结晶倒刺枪锋凌厉寒彻。',
    tags: [
      'weapon',
      'javelin',
      'thrown',
      'spear',
      'ranged',
      'ironthorn',
      'alpine',
      'tier_2',
      'regional_ranged_and_siege_arms',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.08, y: 0.06, z: -0.17 },
    stowEuler: [0, 0, -0.32],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'regional_frost_javelin_hurl',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'javelin',
      handedness: 'one_handed_thrown',
      damageDice: '1d8+1',
      damageType: 'piercing',
      rangeMeters: 40,
      enchantmentBonus: 1,
      buyPrice: 215,
      sellPrice: 108,
      weightKg: 1.85,
      requiredGuildPlateRank: 'D',
      appraisalDc: 13,
      maskedNameZh: '嵌冰青符环与锯齿霜刃的白蜡重标枪',
      passivePowers: ['锯齿冰釉倒刺在命中时留置持续寒蚀裂口', '平衡配重革握便于中距精准强投'],
      inscriptionZh: '铁棘镇雪，寒锋破风',
    },
  },
]);

export const REGIONAL_RANGED_IDS = Object.freeze(
  REGIONAL_RANGED_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...RANGED_BUILDERS_A,
  ...RANGED_BUILDERS_B,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedRangedArm(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing ranged weapon builder for "${spec.id}" in ${PACK_ID}`);
  }
  const sculpted = builder(spec.voxelSizeMeters);
  const prePruneComponents = countConnectedComponents(sculpted.grid);
  const prePruneSolid = computeOccupiedGridBounds(sculpted.grid).solidVoxels;

  const baseFinalized = finalizeWeaponGrid(sculpted, spec);
  const postPruneComponents = countConnectedComponents(baseFinalized.grid);
  const postPruneSolid = computeOccupiedGridBounds(baseFinalized.grid).solidVoxels;
  const droppedVoxels = Math.max(0, prePruneSolid - postPruneSolid);

  // Measure LOD1 prune hygiene directly without mutating the cached LOD0 grid.
  const lod1ProbeGrid = baseFinalized.grid.downsample(2);
  const lod1Prune = lod1ProbeGrid.pruneFloatingVoxels({ policy: 'ground' });

  const armorySocketSpec = Object.freeze({
    id: spec.id,
    label: spec.name,
    kind: baseFinalized.armorySocketSpec.kind,
    combat_set: baseFinalized.armorySocketSpec.combat_set,
    hand: baseFinalized.armorySocketSpec.hand,
    primary_side: baseFinalized.armorySocketSpec.primary_side,
    weaponClass: spec.weaponClass,
    faction: spec.faction,
    region: spec.region,
    tier: baseFinalized.armorySocketSpec.tier,
    grip_m: baseFinalized.armorySocketSpec.grip_m,
    secondary_m: baseFinalized.armorySocketSpec.secondary_m,
    tip_m: baseFinalized.armorySocketSpec.tip_m,
    axis_m: baseFinalized.armorySocketSpec.axis_m,
    face_m: baseFinalized.armorySocketSpec.face_m,
    bounds_min_m: baseFinalized.armorySocketSpec.bounds_min_m,
    bounds_max_m: baseFinalized.armorySocketSpec.bounds_max_m,
  });

  const finalized = {
    ...baseFinalized,
    armorySocketSpec,
    pruneAudit: Object.freeze({
      prePruneComponents,
      postPruneComponents,
      prePruneSolid,
      postPruneSolid,
      droppedVoxels,
      lod1DroppedVoxels: lod1Prune.pruned,
    }),
  };
  _finalizedCache.set(spec.id, finalized);
  return finalized;
}

const _armorySocketSpecsRaw = {};
const _entryMetadataById = new Map();

for (const spec of REGIONAL_RANGED_SPECS) {
  const finalized = getFinalizedRangedArm(spec);
  const meshedLod0 = finalized.grid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  _armorySocketSpecsRaw[spec.id] = finalized.armorySocketSpec;
  _entryMetadataById.set(spec.id, {
    bounds: finalized.bounds,
    armorySocketSpec: finalized.armorySocketSpec,
    pruneAudit: finalized.pruneAudit,
    declaredVertices: Math.min(3000, Math.max(120, meshedLod0.stats.vertexCount)),
    declaredPrimitives: Math.min(64, Math.max(16, Math.round(meshedLod0.stats.quadCount / 60))),
  });
}

/**
 * Exact geometrically derived armory socket specifications for all 6 regional ranged arms.
 */
export const ARMORY_SOCKET_SPECS = Object.freeze(_armorySocketSpecsRaw);

function normalizeVec3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return Object.freeze({
    x: Math.round((v[0] / len) * 1e6) / 1e6,
    y: Math.round((v[1] / len) * 1e6) / 1e6,
    z: Math.round((v[2] / len) * 1e6) / 1e6,
  });
}

function materializeRangedEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = RANGED_FACTION_LINKS[spec.id];

  const primarySocketId = spec.primary_side === 'left' ? 'grip.L' : 'grip.R';
  const primaryBoneId = spec.primary_side === 'left' ? 'hand.L' : 'hand.R';
  const primaryPos = {
    x: sock.grip_m[0],
    y: sock.grip_m[1],
    z: sock.grip_m[2],
  };

  const hasSecondary = sock.secondary_m.length === 3;
  const secondarySocketId = hasSecondary
    ? (spec.primary_side === 'left' ? 'grip.R' : 'grip.L')
    : null;
  const secondaryBoneId = hasSecondary
    ? (spec.primary_side === 'left' ? 'hand.R' : 'hand.L')
    : null;
  const secondaryPos = hasSecondary
    ? {
        x: sock.secondary_m[0],
        y: sock.secondary_m[1],
        z: sock.secondary_m[2],
      }
    : null;

  const {
    attachmentProfile,
    gripSockets,
    colliders,
    interactionSockets,
  } = buildWeaponAttachmentAndSockets({
    id: spec.id,
    bounds,
    primarySocket: primarySocketId,
    primaryPos,
    primaryEuler: spec.primaryEuler,
    secondarySocket: secondarySocketId,
    secondaryPos,
    secondaryEuler: hasSecondary ? spec.primaryEuler : null,
    stowSocket: spec.stowSocket,
    stowPos: spec.stowPos,
    stowEuler: spec.stowEuler,
    exclusiveChannels: spec.exclusiveChannels,
    primaryActionId: spec.primaryActionId,
  });

  const budget = createWeaponVoxelBudget({
    declaredPrimitives: meta.declaredPrimitives,
    declaredVertices: meta.declaredVertices,
    voxelSizeMeters: spec.voxelSizeMeters,
  });

  const iconRecipe = createWeaponIconRecipe(spec.id, {
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
  });

  const dnd = spec.dndEquipment;
  const equipmentMeta = Object.freeze({
    polityId: spec.polityId,
    faction: spec.faction,
    region: spec.region,
    race: spec.race,
    tier: spec.tier,
    equipmentSlot: dnd.equipmentSlot,
    itemClass: dnd.itemClass,
    handedness: dnd.handedness,
    damageDice: dnd.damageDice,
    damageType: dnd.damageType,
    rangeMeters: dnd.rangeMeters,
    acBonus: 0,
    enchantmentBonus: dnd.enchantmentBonus,
    buyPrice: dnd.buyPrice,
    sellPrice: dnd.sellPrice,
    weightKg: dnd.weightKg,
    requiredGuildPlateRank: dnd.requiredGuildPlateRank,
  });

  const handGripSocket = Object.freeze({
    socketId: primarySocketId,
    parentBoneId: primaryBoneId,
    position: Object.freeze({
      x: sock.grip_m[0],
      y: sock.grip_m[1],
      z: sock.grip_m[2],
    }),
    rotation: attachmentProfile.primaryGrip.rotation,
  });

  const secondaryGripSocket = hasSecondary
    ? Object.freeze({
        socketId: secondarySocketId,
        parentBoneId: secondaryBoneId,
        position: Object.freeze({
          x: sock.secondary_m[0],
          y: sock.secondary_m[1],
          z: sock.secondary_m[2],
        }),
        rotation: attachmentProfile.secondaryGrip.rotation,
      })
    : null;

  const muzzleOrTipSocket = Object.freeze({
    socketId: spec.weaponClass === 'firearm' ? 'muzzle' : 'tip',
    parentBoneId: primaryBoneId,
    position: Object.freeze({
      x: sock.tip_m[0],
      y: sock.tip_m[1],
      z: sock.tip_m[2],
    }),
    direction: normalizeVec3(spec.muzzleDir),
  });

  const weaponMeta = Object.freeze({
    weaponClass: spec.weaponClass,
    handedness: spec.handedness,
    gripMode: hasSecondary ? 'two_hand' : 'one_hand',
    delivery: 'ranged_physical',
    gripDiameterMeters: spec.gripDiameterMeters,
    handGripSocket,
    secondaryGripSocket,
    muzzleOrTipSocket,
    gripSocket: attachmentProfile.primaryGrip,
    tier: spec.tier,
    faction: spec.faction,
    polityId: spec.polityId,
    armoryReady: true,
  });

  // Strict closed whitelist on atomicSpec ('version', 'item') per AtomicSpec contract.
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze([...spec.tags]),
      mounts: Object.freeze([
        Object.freeze({
          kind: 'display',
          at: Object.freeze([0, 0, 0]),
          rotation: Object.freeze([0, 0, 0, 1]),
          sizeM: Object.freeze([
            Math.round((bounds.max.x - bounds.min.x) * 10000) / 10000,
            Math.round((bounds.max.y - bounds.min.y) * 10000) / 10000,
            Math.round((bounds.max.z - bounds.min.z) * 10000) / 10000,
          ]),
        }),
      ]),
    }),
  });

  const buildVisual = (ctx = {}) => {
    const finalized = getFinalizedRangedArm(spec);
    const handle = buildWeaponHandle(spec.id, finalized, spec, ctx);
    handle.weaponMeta = weaponMeta;
    handle.object3D.userData = {
      ...handle.object3D.userData,
      faction: spec.faction,
      region: spec.region,
      weaponMeta,
      factionLink,
      armorySocketSpec: finalized.armorySocketSpec,
    };
    return handle;
  };

  const buildAtomicBuffers = (ctx = {}) => {
    const finalized = getFinalizedRangedArm(spec);
    const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
    const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
    const meshed = finalized.grid.meshWithBakedAO({
      lodStep,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    return {
      buffers: meshed.buffers,
      bounds: meshed.bounds,
      stats: meshed.stats,
      atomicSpec,
      weaponMeta,
      voxelGrid: finalized.grid,
      armorySocketSpec: finalized.armorySocketSpec,
      pruneAudit: finalized.pruneAudit,
    };
  };

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    faction: spec.faction,
    region: spec.region,
    race: spec.race,
    tier: spec.tier,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    gripSockets,
    equipmentMeta,
    weaponMeta,
    factionLink,
    atomicSpec,
    armorySocketSpec: sock,
    pruneAudit: meta.pruneAudit,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: dnd.requiredGuildPlateRank,
        appraisalDifficultyDc: dnd.appraisalDc,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: dnd.maskedNameZh,
          maskedLoreZh: '兼具鲜明地域军工形制与远射平衡配重的精工兵刃，经公会鉴定即可辨明真名与属性。',
          apparentRarity: spec.tier === 'T3' ? 'rare' : 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '弓臂与机括受力精准，铭纹间隐含远射校准工艺',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: spec.region === 'underdark' ? 'cursed' : 'neutral',
          trueRarity: spec.tier === 'T3' ? 'very_rare' : 'rare',
          trueStats: {
            polityId: spec.polityId,
            faction: spec.faction,
            region: spec.region,
            race: spec.race,
            tier: spec.tier,
            weaponClass: spec.weaponClass,
            equipmentSlot: dnd.equipmentSlot,
            handedness: dnd.handedness,
            damageDice: dnd.damageDice,
            damageType: dnd.damageType,
            rangeMeters: dnd.rangeMeters,
            enchantmentBonus: dnd.enchantmentBonus,
            buyPrice: dnd.buyPrice,
            sellPrice: dnd.sellPrice,
            weightKg: dnd.weightKg,
          },
          passivePowers: [...dnd.passivePowers],
          otherworldInscriptionZh: dnd.inscriptionZh,
        },
      });
      inst.polityId = spec.polityId;
      inst.faction = spec.faction;
      inst.region = spec.region;
      inst.race = spec.race;
      inst.tier = spec.tier;
      inst.equipmentMeta = equipmentMeta;
      inst.weaponMeta = weaponMeta;
      inst.factionLink = factionLink;
      inst.attachmentProfile = attachmentProfile;
      inst.gripSockets = gripSockets;
      inst.armorySocketSpec = sock;
      return inst;
    },
    buildVisual,
    build: buildVisual,
    buildAtomicBuffers,
  });
}

export const ENTRIES = Object.freeze(
  REGIONAL_RANGED_SPECS.map((spec) => materializeRangedEntry(spec))
);

export const REGIONAL_RANGED_ENTRIES = ENTRIES;
export const entries = ENTRIES;

export function getEntries() {
  return ENTRIES;
}

export function createPack() {
  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    packId: PACK_ID,
    packVersion: PACK_VERSION,
    craftTier: 'v3_mastercraft',
    domain: PACK_DOMAIN,
    polityIds: PACK_POLITY_IDS,
    baseClassesUsed: PACK_BASE_CLASSES_USED,
    rangedFactionLinks: RANGED_FACTION_LINKS,
    lazyLoadable: true,
    entries: ENTRIES,
    async load(scope = null) {
      let disposed = false;
      let cancelScope = null;
      const instances = Object.freeze(
        ENTRIES.map((entry) => entry.createInstance())
      );
      let loadedRecord = null;
      const dispose = () => {
        if (disposed) return;
        disposed = true;
        if (loadedRecord) {
          _activeLoadRecords.delete(loadedRecord);
        }
        const stop = cancelScope;
        cancelScope = null;
        if (typeof stop === 'function') {
          stop();
        }
      };
      loadedRecord = Object.freeze({
        packId: PACK_ID,
        entries: ENTRIES,
        instances,
        dispose,
        get disposed() {
          return disposed;
        },
      });
      _activeLoadRecords.add(loadedRecord);
      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        try {
          const cancel = scope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } catch (err) {
          _activeLoadRecords.delete(loadedRecord);
          disposed = true;
          throw err;
        }
      }
      return loadedRecord;
    },
    dispose() {
      for (const rec of Array.from(_activeLoadRecords)) {
        try {
          rec.dispose();
        } catch {
          // Continue releasing remaining load records.
        }
      }
      _activeLoadRecords.clear();
      _finalizedCache.clear();
    },
  });
}

export const pack = createPack();

export default pack;
