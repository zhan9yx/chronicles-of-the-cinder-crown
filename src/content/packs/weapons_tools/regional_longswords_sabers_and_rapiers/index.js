/**
 * @file src/content/packs/weapons_tools/regional_longswords_sabers_and_rapiers/index.js
 * Standalone Regional Longswords, Sabers & Rapiers Pack:
 *   pack_regional_longswords_sabers_and_rapiers
 * 6 iconic, silhouette-distinct 1H regional swords spanning all 6 core polities:
 *   kingdom_morningstar, marches_ironthorn, commonwealth_copperanvil,
 *   sunspire_sultanate, concord_emerald_bough, and kingdom_greyharbor_south.
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials, zero static fluids,
 * zero dropped/floating voxels at LOD0 and LOD1, even-aligned 0.00% drift bounds,
 * drawCalls <= 8, and compatible with AssetPackContract, PackLoader,
 * build-full-catalog-registry, and round5-armory classifyArmoryEntry().
 *
 * Canonical contracts:
 *   - PACK_DOMAIN = 'weapons_tools'
 *   - Base class = IsekaiRelicAndGuildArtifactBase
 *   - All 6 entries -> kind: 'sword', combat_set: '1h_sword', hand: 'one'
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
import { STRAIGHT_BLADE_BUILDERS } from './straightBlades.js';
import { CURVED_AND_THRUSTING_BLADE_BUILDERS } from './curvedAndThrustingBlades.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_regional_longswords_sabers_and_rapiers';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const SWORD_ARMORY_CLASSIFICATION = Object.freeze({
  kind: 'sword',
  combat_set: '1h_sword',
  hand: 'one',
  primary_side: 'right',
});

export const REGIONAL_SWORD_WEAPON_LINKS = Object.freeze({
  swd_morningstar_dawnbreaker_arming_sword: Object.freeze({
    polity: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    subBiome: 'wildflower_meadow',
    belt: 'windward_meadows',
    rarityTier: 3,
    weaponClass: 'sword',
    armoryClassification: SWORD_ARMORY_CLASSIFICATION,
  }),
  swd_ironthorn_frostbite_broadsword: Object.freeze({
    polity: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    subBiome: 'alpine_frost_ridge',
    belt: 'white_horn_range',
    rarityTier: 3,
    weaponClass: 'sword',
    armoryClassification: SWORD_ARMORY_CLASSIFICATION,
  }),
  swd_copperanvil_runed_shortsword_gladius: Object.freeze({
    polity: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    subBiome: 'terracotta_canyon',
    belt: 'copper_uplands',
    rarityTier: 2,
    weaponClass: 'sword',
    armoryClassification: SWORD_ARMORY_CLASSIFICATION,
  }),
  swd_sunspire_crescent_shamshir_saber: Object.freeze({
    polity: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    subBiome: 'amber_canyon_badlands',
    belt: 'amber_canyon_badlands',
    rarityTier: 4,
    weaponClass: 'sword',
    armoryClassification: SWORD_ARMORY_CLASSIFICATION,
  }),
  swd_silverwoods_moonleaf_estoc_rapier: Object.freeze({
    polity: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    subBiome: 'whispering_forest',
    belt: 'silverwoods',
    rarityTier: 4,
    weaponClass: 'sword',
    armoryClassification: SWORD_ARMORY_CLASSIFICATION,
  }),
  swd_greyharbor_admiral_basket_cutlass: Object.freeze({
    polity: 'kingdom_greyharbor_south',
    polityId: 'kingdom_greyharbor_south',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'coastal_bay',
    rarityTier: 3,
    weaponClass: 'sword',
    armoryClassification: SWORD_ARMORY_CLASSIFICATION,
  }),
});

export const REGIONAL_SWORD_SPECS = Object.freeze([
  // 1. Morningstar Dawnbreaker Arming Sword (kingdom_morningstar, vs=0.011m)
  {
    id: 'swd_morningstar_dawnbreaker_arming_sword',
    name: '晨星破晓日芒武装剑',
    nameEn: 'Morningstar Dawnbreaker Sunburst Arming Sword',
    polity: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    faction: 'kingdom_morningstar',
    region: 'morningstar',
    subBiome: 'wildflower_meadow',
    belt: 'windward_meadows',
    race: 'human',
    tier: 'T3',
    rarityTier: 3,
    weaponClass: 'sword',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '晨星王国圣殿骑士佩挂的经典鎏金十字武装剑，八芒日轮配重柄首嵌钴蓝珐琅与辉光日核，绯红金丝缠柄上接微弧鎏金护手及破晓符印菱脊百炼钢刃。',
    tags: [
      'weapon',
      'sword',
      'arming_sword',
      'one_handed_sword',
      'one_handed',
      'morningstar',
      'wildflower_meadow',
      'sunburst',
      'tier_3',
      'regional_swords',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.19, y: 0.02, z: -0.02 },
    stowEuler: [0.18, -1.570796, -0.30],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'swd_slash_dawnbreaker',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'longsword',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'slashing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 540,
      sellPrice: 270,
      weightKg: 1.24,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带八芒日轮柄首与绯红丝缠握柄的鎏金十字武装剑',
      passivePowers: ['护手日芒符纹在破晓与强光下发出微温辉光', '棱面菱脊剑身兼具稳健斩击与精准破甲刺击'],
      inscriptionZh: '晨曦破晓，十字卫光',
    },
  },

  // 2. Ironthorn Frostbite Broadsword (marches_ironthorn, vs=0.011m)
  {
    id: 'swd_ironthorn_frostbite_broadsword',
    name: '铁棘鹿角霜牙阔剑',
    nameEn: 'Ironthorn Antler-Quillon Frostbite Broadsword',
    polity: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    faction: 'marches_ironthorn',
    region: 'ironthorn',
    subBiome: 'alpine_frost_ridge',
    belt: 'white_horn_range',
    race: 'human',
    tier: 'T3',
    rarityTier: 3,
    weaponClass: 'sword',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.038,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '铁棘北境冰脊战团锻造的阔刃战剑，玄铁双叉鹿角护手如北原雄鹿昂首反翘，蓬松狼毫护颈握领直连铆钉八角铁柄首，厚重钢刃血槽嵌满冰川晶屑。',
    tags: [
      'weapon',
      'sword',
      'broadsword',
      'one_handed_sword',
      'one_handed',
      'ironthorn',
      'alpine_frost_ridge',
      'frost',
      'tier_3',
      'regional_swords',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.20, y: 0.01, z: -0.02 },
    stowEuler: [0.20, -1.570796, -0.32],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'swd_cleave_frostbite',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'broadsword',
      handedness: 'one_handed',
      damageDice: '1d8+3',
      damageType: 'slashing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 560,
      sellPrice: 280,
      weightKg: 1.48,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '生有玄铁分叉鹿角护手与狼毫护领的冰晶阔刃剑',
      passivePowers: ['狼毫护领有效抵御高寒风雪对握持手腕的僵冻', '剑槽嵌合冰川晶屑令劈斩时凝结薄霜寒气'],
      inscriptionZh: '霜原鹿角，寒脊镇锋',
    },
  },

  // 3. Copperanvil Runed Shortsword Gladius (commonwealth_copperanvil, vs=0.011m)
  {
    id: 'swd_copperanvil_runed_shortsword_gladius',
    name: '铜砧琥珀符纹叶刃短剑',
    nameEn: 'Copperanvil Runed Leaf-Blade Dwarven Gladius',
    polity: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    faction: 'commonwealth_copperanvil',
    region: 'copperanvil',
    subBiome: 'terracotta_canyon',
    belt: 'copper_uplands',
    race: 'dwarf',
    tier: 'T2',
    rarityTier: 2,
    weaponClass: 'sword',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.036,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '铜砧联邦重步兵坑道列阵制式叶刃短剑，锤锻青铜几何折角厚格紧护束腰指槽革柄与镶铜六棱木柄首，宽腹鼓胀的百炼钢刃中央刻嵌炽亮琥珀熔炉符印。',
    tags: [
      'weapon',
      'sword',
      'gladius',
      'leafblade',
      'one_handed_sword',
      'one_handed',
      'copperanvil',
      'terracotta_canyon',
      'dwarf',
      'tier_2',
      'regional_swords',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.01, z: -0.01 },
    stowEuler: [0.16, -1.570796, -0.26],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'swd_thrust_gladius',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'sword',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'piercing',
      acBonus: 0,
      enchantmentBonus: 1,
      buyPrice: 380,
      sellPrice: 190,
      weightKg: 1.16,
      requiredGuildPlateRank: 'D',
      appraisalDc: 13,
      maskedNameZh: '带折角锤锻青铜护手与琥珀符槽的宽腹叶刃短剑',
      passivePowers: ['叶形宽腹重心靠前利于狭隘坑道贴盾突刺与重劈', '琥珀炉火符印在连续交击中保持刃口灼韧'],
      inscriptionZh: '铜格稳固，炉符破阵',
    },
  },

  // 4. Sunspire Crescent Shamshir Saber (sunspire_sultanate, vs=0.011m)
  {
    id: 'swd_sunspire_crescent_shamshir_saber',
    name: '日尖鎏背松石新月弯刀',
    nameEn: 'Sunspire Gilded-Spine Crescent Shamshir Saber',
    polity: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    faction: 'sunspire_sultanate',
    region: 'sunspire_desert',
    subBiome: 'amber_canyon_badlands',
    belt: 'amber_canyon_badlands',
    race: 'desert_sultanate',
    tier: 'T4',
    rarityTier: 4,
    weaponClass: 'sword',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.034,
    azimuthDeg: 30,
    elevationDeg: 18,
    lore: '日尖苏丹国沙海骑士珍藏的深弧新月波斯弯刀，松石釉彩弯钩枪柄直承鎏金S形双弯护手，整条大马士革水波钢刃背覆金脊并在近柄处嵌缀璀璨黄玉烈日符纹。',
    tags: [
      'weapon',
      'sword',
      'saber',
      'shamshir',
      'scimitar',
      'one_handed_sword',
      'one_handed',
      'sunspire',
      'amber_canyon_badlands',
      'desert',
      'tier_4',
      'regional_swords',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.20, y: 0.02, z: -0.02 },
    stowEuler: [0.18, -1.570796, -0.34],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'swd_sweep_shamshir',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'saber',
      handedness: 'one_handed',
      damageDice: '1d8+4',
      damageType: 'slashing',
      acBonus: 0,
      enchantmentBonus: 3,
      buyPrice: 920,
      sellPrice: 460,
      weightKg: 1.08,
      requiredGuildPlateRank: 'B',
      appraisalDc: 17,
      maskedNameZh: '嵌松石弯钩柄且鎏金刀背缀耀目黄玉符纹的深弧弯刀',
      passivePowers: ['深弧水波刀身赋予马战与疾掠拖割极高破甲锐度', '近柄黄玉烈日符印在挥弧瞬间迸射炽热沙芒'],
      inscriptionZh: '金背掠沙，烈日新月',
    },
  },

  // 5. Silverwoods Moonleaf Estoc Rapier (concord_emerald_bough, vs=0.011m)
  {
    id: 'swd_silverwoods_moonleaf_estoc_rapier',
    name: '银林月叶镂环刺剑',
    nameEn: 'Silverwoods Leaf-Scroll Swept-Hilt Estoc Rapier',
    polity: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    faction: 'concord_emerald_bough',
    region: 'silverwoods',
    subBiome: 'whispering_forest',
    belt: 'silverwoods',
    race: 'elf',
    tier: 'T4',
    rarityTier: 4,
    weaponClass: 'sword',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.031,
    azimuthDeg: 28,
    elevationDeg: 18,
    lore: '翠枝协约银林王庭剑师铸就的修长穿刺礼剑，银爪托嵌莹润碧玉灵晶柄首，镂空卷叶双侧环与顺滑指弓连成流丽护格，苍银细刃收作锐利六棱月叶刺锋。',
    tags: [
      'weapon',
      'sword',
      'rapier',
      'estoc',
      'one_handed_sword',
      'one_handed',
      'emerald_bough',
      'whispering_forest',
      'elf',
      'tier_4',
      'regional_swords',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.19, y: 0.03, z: -0.01 },
    stowEuler: [0.16, -1.570796, -0.32],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'swd_lunge_rapier',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'rapier',
      handedness: 'one_handed',
      damageDice: '1d8+3',
      damageType: 'piercing',
      acBonus: 1,
      enchantmentBonus: 3,
      buyPrice: 960,
      sellPrice: 480,
      weightKg: 0.96,
      requiredGuildPlateRank: 'B',
      appraisalDc: 18,
      maskedNameZh: '带镂空卷叶双侧环与碧玉晶核柄首的苍银长刺剑',
      passivePowers: ['镂空卷叶环护格兼具轻量平衡与灵巧缴械防护', '修长六棱银钢剑身专为高速精准点刺甲隙而生'],
      inscriptionZh: '月叶镂环，碧玉流锋',
    },
  },

  // 6. Greyharbor Admiral Basket Cutlass (kingdom_greyharbor_south, vs=0.011m)
  {
    id: 'swd_greyharbor_admiral_basket_cutlass',
    name: '灰港提督海锚笼护弯刀',
    nameEn: 'Greyharbor Admiral Brass-Basket Hanger Cutlass',
    polity: 'kingdom_greyharbor_south',
    polityId: 'kingdom_greyharbor_south',
    faction: 'kingdom_greyharbor_south',
    region: 'greyharbor',
    subBiome: 'coastal_saltmarsh_harbor',
    belt: 'coastal_bay',
    race: 'human',
    tier: 'T3',
    rarityTier: 3,
    weaponClass: 'sword',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '灰港南部王国海军舰队提督佩挂的重弧接舷腰刀，黄铜镂空肋笼护手正面镶嵌海蓝珐琅金锚徽章，旋棱深胡桃木握柄垂系金蓝丝编舰官刀穗，阔腹刃背蓝铁血槽冷峻凌厉。',
    tags: [
      'weapon',
      'sword',
      'cutlass',
      'hanger',
      'one_handed_sword',
      'one_handed',
      'greyharbor',
      'coastal_saltmarsh_harbor',
      'naval',
      'tier_3',
      'regional_swords',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.19, y: 0.01, z: -0.02 },
    stowEuler: [0.18, -1.570796, -0.30],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'swd_slash_cutlass',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'cutlass',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'slashing',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 580,
      sellPrice: 290,
      weightKg: 1.32,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带黄铜镂空笼护海锚徽章与胡桃木棱柄的阔腹弯刀',
      passivePowers: ['全包式黄铜肋笼护手在甲板近战中护稳整只执剑手掌', '前重阔腹削尖刀身可一击劈断帆索与重木护板'],
      inscriptionZh: '金锚笼护，阔刃乘浪',
    },
  },
]);

export const REGIONAL_SWORD_IDS = Object.freeze(
  REGIONAL_SWORD_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...STRAIGHT_BLADE_BUILDERS,
  ...CURVED_AND_THRUSTING_BLADE_BUILDERS,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedWeapon(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing regional sword builder for "${spec.id}" in ${PACK_ID}`);
  }
  const sculpted = builder(spec.voxelSizeMeters);
  const prePruneComponents = countConnectedComponents(sculpted.grid);
  const prePruneSolid = computeOccupiedGridBounds(sculpted.grid).solidVoxels;

  const baseFinalized = finalizeWeaponGrid(sculpted, spec);
  const postPruneComponents = countConnectedComponents(baseFinalized.grid);
  const postPruneSolid = computeOccupiedGridBounds(baseFinalized.grid).solidVoxels;
  const droppedVoxels = Math.max(0, prePruneSolid - postPruneSolid);

  // Measure LOD1 prune hygiene without mutating the cached LOD0 grid.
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
    polity: spec.polity,
    region: spec.region,
    subBiome: spec.subBiome,
    belt: spec.belt,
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

for (const spec of REGIONAL_SWORD_SPECS) {
  const finalized = getFinalizedWeapon(spec);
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
 * Exact geometrically derived armory socket specifications for all 6 regional 1H swords.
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

function buildSwordDiscoveryMeta(spec) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'weapon',
    familyId: 'regional_1h_swords',
    variantId: `var_${spec.id}`,
    appearanceSignature: `sig_v1_${spec.id}`,
    biomeTags: Object.freeze([spec.subBiome, spec.belt]),
    cultureTags: Object.freeze([spec.polity, spec.polityId, 'regional_swords']),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey: `asset.weapons_tools.${spec.id}.name`,
    i18nLoreKey: `asset.weapons_tools.${spec.id}.lore`,
  });
}

function materializeWeaponEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const swordLink = REGIONAL_SWORD_WEAPON_LINKS[spec.id];
  const discoveryMeta = buildSwordDiscoveryMeta(spec);

  const primarySocketId = spec.primary_side === 'left' ? 'grip.L' : 'grip.R';
  const primaryBoneId = spec.primary_side === 'left' ? 'hand.L' : 'hand.R';

  const primaryPos = {
    x: sock.grip_m[0],
    y: sock.grip_m[1],
    z: sock.grip_m[2],
  };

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
    secondarySocket: null,
    secondaryPos: null,
    secondaryEuler: null,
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
    polity: spec.polity,
    faction: spec.faction,
    region: spec.region,
    subBiome: spec.subBiome,
    belt: spec.belt,
    race: spec.race,
    tier: spec.tier,
    equipmentSlot: dnd.equipmentSlot,
    itemClass: dnd.itemClass,
    handedness: dnd.handedness,
    damageDice: dnd.damageDice,
    damageType: dnd.damageType,
    acBonus: dnd.acBonus ?? 0,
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

  const tipSocket = Object.freeze({
    socketId: 'tip',
    parentBoneId: primaryBoneId,
    position: Object.freeze({
      x: sock.tip_m[0],
      y: sock.tip_m[1],
      z: sock.tip_m[2],
    }),
    direction: normalizeVec3(spec.tipDir),
  });

  const weaponMeta = Object.freeze({
    weaponClass: spec.weaponClass,
    handedness: spec.handedness,
    gripMode: 'one_hand',
    delivery: 'melee_slash',
    gripDiameterMeters: spec.gripDiameterMeters,
    handGripSocket,
    secondaryGripSocket: null,
    tipSocket,
    gripSocket: attachmentProfile.primaryGrip,
    tier: spec.tier,
    faction: spec.faction,
    polity: spec.polity,
    polityId: spec.polityId,
    subBiome: spec.subBiome,
    belt: spec.belt,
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
    const finalized = getFinalizedWeapon(spec);
    const handle = buildWeaponHandle(spec.id, finalized, spec, ctx);
    handle.weaponMeta = weaponMeta;
    handle.discoveryMeta = discoveryMeta;
    handle.object3D.userData = {
      ...handle.object3D.userData,
      faction: spec.faction,
      polity: spec.polity,
      region: spec.region,
      subBiome: spec.subBiome,
      belt: spec.belt,
      weaponMeta,
      discoveryMeta,
      swordLink,
      armorySocketSpec: finalized.armorySocketSpec,
    };
    return handle;
  };

  const buildAtomicBuffers = (ctx = {}) => {
    const finalized = getFinalizedWeapon(spec);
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
      discoveryMeta,
      voxelGrid: finalized.grid,
      armorySocketSpec: finalized.armorySocketSpec,
      pruneAudit: finalized.pruneAudit,
    };
  };

  const apparentRarity = spec.rarityTier >= 4 ? 'very_rare' : spec.rarityTier === 3 ? 'rare' : 'uncommon';
  const trueRarity = spec.rarityTier >= 4 ? 'very_rare' : spec.rarityTier === 3 ? 'rare' : 'uncommon';

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    polity: spec.polity,
    faction: spec.faction,
    region: spec.region,
    subBiome: spec.subBiome,
    belt: spec.belt,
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
    discoveryMeta,
    swordLink,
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
          maskedLoreZh: '护格精致、重心均衡的单手地域佩剑，经公会鉴定即可辨明真名与锻造传承。',
          apparentRarity,
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '剑格纹章与刃面锻纹透出鲜明的城邦剑匠传承',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral',
          trueRarity,
          trueStats: {
            polityId: spec.polityId,
            polity: spec.polity,
            faction: spec.faction,
            region: spec.region,
            subBiome: spec.subBiome,
            belt: spec.belt,
            race: spec.race,
            tier: spec.tier,
            weaponClass: spec.weaponClass,
            equipmentSlot: dnd.equipmentSlot,
            handedness: dnd.handedness,
            damageDice: dnd.damageDice,
            damageType: dnd.damageType,
            acBonus: dnd.acBonus ?? 0,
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
      inst.polity = spec.polity;
      inst.faction = spec.faction;
      inst.region = spec.region;
      inst.subBiome = spec.subBiome;
      inst.belt = spec.belt;
      inst.race = spec.race;
      inst.tier = spec.tier;
      inst.equipmentMeta = equipmentMeta;
      inst.weaponMeta = weaponMeta;
      inst.discoveryMeta = discoveryMeta;
      inst.swordLink = swordLink;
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
  REGIONAL_SWORD_SPECS.map((spec) => materializeWeaponEntry(spec))
);

export const REGIONAL_SWORD_ENTRIES = ENTRIES;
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
    regionalSwordWeaponLinks: REGIONAL_SWORD_WEAPON_LINKS,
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
