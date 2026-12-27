/**
 * @file src/content/packs/weapons_tools/regional_maces_warhammers_and_scepters/index.js
 * Standalone Regional Maces, Warhammers & Martial Scepters Armory Pack:
 *   pack_regional_maces_warhammers_and_scepters
 * 6 vivid, silhouette-distinct 1H regional blunt arms spanning all 6 core regions:
 *   kingdom_morningstar, marches_ironthorn, commonwealth_copperanvil,
 *   sunspire_sultanate, concord_emerald_bough, and kingdom_greyharbor_south.
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials, zero static fluids,
 * zero dropped/floating voxels at LOD0 and LOD1, even-aligned 0.00% drift bounds, and
 * compatible with AssetPackContract, PackLoader, build-full-catalog-registry, and
 * round5-armory classifyArmoryEntry().
 *
 * Canonical contracts:
 *   - PACK_DOMAIN = 'weapons_tools'
 *   - Base class = IsekaiRelicAndGuildArtifactBase
 *   - 5 maces/warhammers/scepter/maul -> kind: 'mace', combat_set: '1h_axe', hand: 'one'
 *   - 1 druid shillelagh war-club -> kind: 'club', combat_set: '1h_axe', hand: 'one'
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
import { MACES_A_BUILDERS } from './macesA.js';
import { MACES_B_BUILDERS } from './macesB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_regional_maces_warhammers_and_scepters';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const REGIONAL_MACE_WEAPON_LINKS = Object.freeze({
  mce_morningstar_sunburst_flanged_mace: Object.freeze({
    subBiome: 'wildflower_meadow',
    polity: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    faction: 'kingdom_morningstar',
    region: 'morningstar',
    belt: 'dawn_heartlands',
    rarityTier: 3,
    tier: 'T3',
    weaponClass: 'mace',
    handedness: 'one_hand',
    role: 'paladin_sunburst_flanged_mace',
    recommendedBearer: 'morningstar_sun_paladin',
    armoryClassification: Object.freeze({
      kind: 'mace',
      combat_set: '1h_axe',
      hand: 'one',
      primary_side: 'right',
    }),
    roleSummary: 'Six-flanged gilded bronze and forged-steel paladin mace crowned by a radiating sunburst finial over a fluted steel haft, crimson leather wrap, and glowing gold crest bands.',
  }),
  mce_ironthorn_glacier_spiked_morningstar: Object.freeze({
    subBiome: 'alpine_frost_ridge',
    polity: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    faction: 'marches_ironthorn',
    region: 'ironthorn',
    belt: 'northern_marches',
    rarityTier: 3,
    tier: 'T3',
    weaponClass: 'mace',
    handedness: 'one_hand',
    role: 'frost_ridge_spiked_morningstar',
    recommendedBearer: 'ironthorn_glacier_warden',
    armoryClassification: Object.freeze({
      kind: 'mace',
      combat_set: '1h_axe',
      hand: 'one',
      primary_side: 'right',
    }),
    roleSummary: 'Heavy dark-iron spiked morningstar war-head studded with crystalline glacier ice spikes, frost-engraved neck collar, oak-and-iron haft, and thick wolf-fur pommel cuff.',
  }),
  mce_copperanvil_runed_forge_warhammer: Object.freeze({
    subBiome: 'terracotta_canyon',
    polity: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    faction: 'commonwealth_copperanvil',
    region: 'copperanvil',
    belt: 'copper_uplands',
    rarityTier: 3,
    tier: 'T3',
    weaponClass: 'mace',
    handedness: 'one_hand',
    role: 'dwarven_runed_crowbeak_warhammer',
    recommendedBearer: 'copperanvil_hearth_breaker',
    armoryClassification: Object.freeze({
      kind: 'mace',
      combat_set: '1h_axe',
      hand: 'one',
      primary_side: 'right',
    }),
    roleSummary: 'Stout 1H dwarven crow-beak warhammer with chamfered forged-steel striking face, brass collar bands, glowing amber anvil-rune cheek inlays, and leather-bound oak grip.',
  }),
  mce_sunspire_solar_lotus_scepter: Object.freeze({
    subBiome: 'amber_canyon_badlands',
    polity: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    faction: 'sunspire_sultanate',
    region: 'sunspire_desert',
    belt: 'sunspire_dunes',
    rarityTier: 4,
    tier: 'T4',
    weaponClass: 'mace',
    handedness: 'one_hand',
    role: 'sultanate_solar_lotus_scepter',
    recommendedBearer: 'sunspire_solar_vizier',
    armoryClassification: Object.freeze({
      kind: 'mace',
      combat_set: '1h_axe',
      hand: 'one',
      primary_side: 'right',
    }),
    roleSummary: 'Regal martial gilded-brass desert war-scepter topped by cupped turquoise-enamel lotus petals cradling a luminous solar topaz core over a lapis-inlaid cedar shaft.',
  }),
  mce_silverwoods_ironwood_druid_shillelagh: Object.freeze({
    subBiome: 'whispering_forest',
    polity: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    faction: 'concord_emerald_bough',
    region: 'silverwoods',
    belt: 'sylvan_reaches',
    rarityTier: 3,
    tier: 'T3',
    weaponClass: 'club',
    handedness: 'one_hand',
    role: 'elven_druid_ironwood_shillelagh',
    recommendedBearer: 'silverwoods_thorn_druid',
    armoryClassification: Object.freeze({
      kind: 'club',
      combat_set: '1h_axe',
      hand: 'one',
      primary_side: 'right',
    }),
    roleSummary: 'Gnarled twisted pale-ironwood druid war-club with natural knotted root burl clasping a glowing emerald sap-crystal heart, wrapped leather grip, and brass leaf-band ferrules.',
  }),
  mce_greyharbor_boarding_belaying_maul: Object.freeze({
    subBiome: 'coastal_saltmarsh_harbor',
    polity: 'kingdom_greyharbor_south',
    polityId: 'kingdom_greyharbor_south',
    faction: 'kingdom_greyharbor_south',
    region: 'greyharbor',
    belt: 'eastmere_lowlands',
    rarityTier: 2,
    tier: 'T2',
    weaponClass: 'mace',
    handedness: 'one_hand',
    role: 'naval_boarding_belaying_maul',
    recommendedBearer: 'greyharbor_deck_bosun',
    armoryClassification: Object.freeze({
      kind: 'mace',
      combat_set: '1h_axe',
      hand: 'one',
      primary_side: 'right',
    }),
    roleSummary: 'Heavy brass-shod teak naval boarding maul-club with iron striking bands, embossed brass anchor boss plates, corded hemp grip, and cast-brass lanyard ring pommel.',
  }),
});

export const REGIONAL_MACE_WEAPON_SPECS = Object.freeze([
  // 1. Morningstar Sunburst Flanged Mace (kingdom_morningstar, wildflower_meadow, T3, vs=0.010m)
  {
    id: 'mce_morningstar_sunburst_flanged_mace',
    name: '晨星日冕六翼镀金权锤',
    nameEn: 'Morningstar Gilded Sunburst Six-Flanged Paladin Mace',
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    subBiome: 'wildflower_meadow',
    climateTags: Object.freeze(['temperate', 'sunny']),
    race: 'human',
    tier: 'T3',
    rarityTier: 3,
    weaponClass: 'mace',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '晨星王国圣殿骑士团惯用的六翼镀金青铜破甲权锤，凹槽钢柄缠裹绯红熟革与金丝，双道炽金纹环映照日冕尖顶与锻钢六翼。',
    tags: [
      'weapon',
      'mace',
      'flanged_mace',
      'one_handed',
      'morningstar',
      'paladin',
      'sunburst',
      'tier_3',
      'regional_blunt_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.19, y: 0.02, z: -0.04 },
    stowEuler: [0.16, 1.570796, 0.22],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'mce_strike_sunburst_mace',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'mace',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'bludgeoning',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 480,
      sellPrice: 240,
      weightKg: 1.95,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带六翼镀金锤头与绯红金丝握柄的日冕权锤',
      passivePowers: ['六道弧形破甲翼缘可震裂重甲板筋并造成钝击破衡', '炽金纹环在迎敌重砸时迸发耀眼晨光微芒'],
      inscriptionZh: '六翼承日，晨光镇甲',
    },
  },

  // 2. Ironthorn Glacier Spiked Morningstar (marches_ironthorn, alpine_frost_ridge, T3, vs=0.010m)
  {
    id: 'mce_ironthorn_glacier_spiked_morningstar',
    name: '铁棘冰棱玄铁狼牙锤',
    nameEn: 'Ironthorn Glacier-Spiked Dark-Iron Morningstar',
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    subBiome: 'alpine_frost_ridge',
    climateTags: Object.freeze(['cold', 'alpine']),
    race: 'human',
    tier: 'T3',
    rarityTier: 3,
    weaponClass: 'mace',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.038,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '铁棘边塞寒脊守军锻造的沉重玄铁狼牙锤，球首放射镶嵌永冻冰川晶棱，霜纹颈箍下接嵌铁橡木长柄与厚实灰白狼毛柄尾护圈。',
    tags: [
      'weapon',
      'mace',
      'morningstar',
      'spiked_mace',
      'one_handed',
      'ironthorn',
      'frost',
      'tier_3',
      'regional_blunt_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.20, y: 0.02, z: -0.04 },
    stowEuler: [0.18, 1.570796, 0.24],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'mce_crush_glacier_morningstar',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'morningstar',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'piercing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 465,
      sellPrice: 233,
      weightKg: 2.25,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '嵌冰川晶棱与狼毛柄尾护圈的玄铁球锤',
      passivePowers: ['十六道放射永冻冰棱在重击时兼备钝击与穿刺寒伤', '灰白狼毫护圈与生皮握带防止严寒暴雪中脱手'],
      inscriptionZh: '霜棱破盾，铁棘镇塞',
    },
  },

  // 3. Copperanvil Runed Forge Warhammer (commonwealth_copperanvil, terracotta_canyon, T3, vs=0.010m)
  {
    id: 'mce_copperanvil_runed_forge_warhammer',
    name: '铜砧符纹矮人鸦喙战锤',
    nameEn: 'Copperanvil Runed Forge Crow-Beak Warhammer',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    subBiome: 'terracotta_canyon',
    climateTags: Object.freeze(['arid', 'mountain']),
    race: 'dwarf',
    tier: 'T3',
    rarityTier: 3,
    weaponClass: 'mace',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.038,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '铜砧联邦铸炉卫士单手挥舞的矮人鸦喙战锤，斜切锻钢方锤面与破甲曲喙对称分布，锤颊青铜护板嵌炽暖琥珀铁砧符文，握柄紧裹深棕熟革。',
    tags: [
      'weapon',
      'mace',
      'warhammer',
      'forge_hammer',
      'one_handed',
      'copperanvil',
      'dwarf',
      'tier_3',
      'regional_blunt_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.19, y: 0.02, z: -0.04 },
    stowEuler: [0.16, 1.570796, 0.24],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'mce_smash_forge_warhammer',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'warhammer',
      handedness: 'one_handed',
      damageDice: '1d8+3',
      damageType: 'bludgeoning',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 490,
      sellPrice: 245,
      weightKg: 2.35,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带斜切钢面、鸦喙反钩与琥珀砧符的单手矮人战锤',
      passivePowers: ['正反双面兼具锻钢重砸与弧喙穿甲凿击之能', '炽暖铁砧符纹在碰撞硬甲时激荡灼热震波'],
      inscriptionZh: '炉砧铭心，鸦喙裂钢',
    },
  },

  // 4. Sunspire Solar Lotus Scepter (sunspire_sultanate, amber_canyon_badlands, T4, vs=0.010m)
  {
    id: 'mce_sunspire_solar_lotus_scepter',
    name: '日尖松石莲座曜金权杖锤',
    nameEn: 'Sunspire Turquoise-Lotus Solar Topaz Martial Scepter',
    faction: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'sunspire_desert',
    subBiome: 'amber_canyon_badlands',
    climateTags: Object.freeze(['arid', 'hot']),
    race: 'desert_sultanate',
    tier: 'T4',
    rarityTier: 4,
    weaponClass: 'mace',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.034,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '日尖苏丹国近卫督军所持的礼战鎏金短权杖锤，嵌青金石釉带雪松木柄托起双层松石珐琅莲瓣，四道金爪拱卫璀璨炽亮太阳黄玉符核。',
    tags: [
      'weapon',
      'mace',
      'scepter',
      'one_handed',
      'sunspire',
      'desert',
      'solar',
      'tier_4',
      'regional_blunt_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.18, y: 0.02, z: -0.02 },
    stowEuler: [0.14, 1.570796, 0.22],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'mce_strike_solar_scepter',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'mace',
      handedness: 'one_handed',
      damageDice: '1d8+3',
      damageType: 'bludgeoning',
      acBonus: 1,
      enchantmentBonus: 3,
      buyPrice: 780,
      sellPrice: 390,
      weightKg: 1.65,
      requiredGuildPlateRank: 'B',
      appraisalDc: 18,
      maskedNameZh: '双层松石珐琅莲瓣托举黄玉光核的鎏金短权杖锤',
      passivePowers: ['莲座内聚的太阳黄玉符核在击打瞬间释出炽烈辉光冲击', '嵌青金石釉条与绯红丝柄平衡礼仪威仪与近战挥砸'],
      inscriptionZh: '莲开沙海，日玉照廷',
    },
  },

  // 5. Silverwoods Ironwood Druid Shillelagh (concord_emerald_bough, whispering_forest, T3, vs=0.010m)
  {
    id: 'mce_silverwoods_ironwood_druid_shillelagh',
    name: '银林苍木翡晶德鲁伊短棒',
    nameEn: 'Silverwoods Gnarled Ironwood Emerald-Sap Druid Shillelagh',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    subBiome: 'whispering_forest',
    climateTags: Object.freeze(['temperate', 'forest']),
    race: 'elf',
    tier: 'T3',
    rarityTier: 3,
    weaponClass: 'club',
    kind: 'club',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '翠枝协约低语古林德鲁伊以千年苍白铁木盘根天然削制而成的战棒，曲节虬结树瘤四爪紧抱莹润翠绿树汁灵晶，柄身箍缀黄铜叶纹铁环并生苔叶。',
    tags: [
      'weapon',
      'club',
      'war_club',
      'shillelagh',
      'one_handed',
      'emerald_bough',
      'silverwoods',
      'druid',
      'tier_3',
      'regional_blunt_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.19, y: 0.02, z: -0.04 },
    stowEuler: [0.16, 1.570796, 0.24],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'mce_bash_ironwood_shillelagh',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'club',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'bludgeoning',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 430,
      sellPrice: 215,
      weightKg: 1.55,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '虬结苍木根瘤紧抱翠绿灵晶且缀叶纹铜箍的战棒',
      passivePowers: ['致密如铁的千年苍木树瘤赋予远超寻常木棒的打击动量', '翠绿树汁晶核共鸣林地生机强化格挡韧性'],
      inscriptionZh: '古根抱翠，铁木长青',
    },
  },

  // 6. Greyharbor Boarding Belaying Maul (kingdom_greyharbor_south, coastal_saltmarsh_harbor, T2, vs=0.010m)
  {
    id: 'mce_greyharbor_boarding_belaying_maul',
    name: '灰港铜箍铁锚接舷系索锤',
    nameEn: 'Greyharbor Brass-Shod Teak Naval Boarding Belaying Maul',
    faction: 'kingdom_greyharbor_south',
    polityId: 'kingdom_greyharbor_south',
    region: 'greyharbor',
    subBiome: 'coastal_saltmarsh_harbor',
    climateTags: Object.freeze(['coastal', 'humid']),
    race: 'human',
    tier: 'T2',
    rarityTier: 2,
    weaponClass: 'mace',
    kind: 'mace',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.038,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '灰港南部王国舰队水手长随手取用的厚重柚木接舷系索锤，锤头紧束三道铆铁击箍并镶海蓝珐琅金锚浮雕铭牌，粗麻绳缠柄尾铸黄铜系索吊环。',
    tags: [
      'weapon',
      'mace',
      'maul',
      'boarding_club',
      'one_handed',
      'greyharbor',
      'naval',
      'tier_2',
      'regional_blunt_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.20, y: 0.01, z: -0.04 },
    stowEuler: [0.16, 1.570796, 0.22],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'mce_heave_belaying_maul',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'mace',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'bludgeoning',
      acBonus: 0,
      enchantmentBonus: 1,
      buyPrice: 240,
      sellPrice: 120,
      weightKg: 1.85,
      requiredGuildPlateRank: 'D',
      appraisalDc: 13,
      maskedNameZh: '带三道铆铁击箍与海蓝金锚徽牌的柚木接舷重棒',
      passivePowers: ['厚重铁箍铜钉鼓首在狭窄甲板搏杀中势大力沉', '粗麻绳缠柄与黄铜系索尾环防湿滑耐海盐腐蚀'],
      inscriptionZh: '金锚稳舵，铁箍定舷',
    },
  },
]);

export const REGIONAL_MACE_WEAPON_IDS = Object.freeze(
  REGIONAL_MACE_WEAPON_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...MACES_A_BUILDERS,
  ...MACES_B_BUILDERS,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedWeapon(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing regional mace builder for "${spec.id}" in ${PACK_ID}`);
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

for (const spec of REGIONAL_MACE_WEAPON_SPECS) {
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
 * Exact geometrically derived armory socket specifications for all 6 regional blunt arms.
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

function materializeWeaponEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = REGIONAL_MACE_WEAPON_LINKS[spec.id];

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
    faction: spec.faction,
    region: spec.region,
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
    delivery: 'melee_blunt',
    gripDiameterMeters: spec.gripDiameterMeters,
    handGripSocket,
    secondaryGripSocket: null,
    tipSocket,
    gripSocket: attachmentProfile.primaryGrip,
    tier: spec.tier,
    faction: spec.faction,
    polityId: spec.polityId,
    armoryReady: true,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: `mce_${factionLink.role}`,
    variantId: `var_${spec.id}`,
    appearanceSignature: `appsig_${spec.id}_v1`,
    biomeTags: Object.freeze([spec.subBiome]),
    climateTags: spec.climateTags,
    cultureTags: Object.freeze([spec.faction]),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey: `pack.regional_maces_warhammers_and_scepters.${spec.id}.name`,
    i18nLoreKey: `pack.regional_maces_warhammers_and_scepters.${spec.id}.lore`,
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
      region: spec.region,
      subBiome: spec.subBiome,
      weaponMeta,
      discoveryMeta,
      factionLink,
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
    subBiome: spec.subBiome,
    belt: factionLink.belt,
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
    factionLink,
    atomicSpec,
    armorySocketSpec: sock,
    pruneAudit: meta.pruneAudit,
    budget,
    iconRecipe,
    createInstance() {
      const apparentRarity = spec.rarityTier >= 4 ? 'very_rare' : spec.rarityTier === 3 ? 'rare' : 'uncommon';
      const trueRarity = spec.rarityTier >= 4 ? 'very_rare' : spec.rarityTier === 3 ? 'rare' : 'uncommon';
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
          maskedLoreZh: spec.kind === 'club'
            ? '沉实虬结、重心稳健的单手林地战棒，经公会鉴定即可辨明真名与属性。'
            : '锤首厚重、配平考究的单手重型打击兵器，经公会鉴定即可辨明真名与属性。',
          apparentRarity,
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '锤首纹章与锻造风格透出鲜明的城邦武库匠意',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral',
          trueRarity,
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
      inst.faction = spec.faction;
      inst.region = spec.region;
      inst.subBiome = spec.subBiome;
      inst.belt = factionLink.belt;
      inst.race = spec.race;
      inst.tier = spec.tier;
      inst.equipmentMeta = equipmentMeta;
      inst.weaponMeta = weaponMeta;
      inst.discoveryMeta = discoveryMeta;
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
  REGIONAL_MACE_WEAPON_SPECS.map((spec) => materializeWeaponEntry(spec))
);

export const REGIONAL_MACE_WEAPON_ENTRIES = ENTRIES;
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
    regionalMaceWeaponLinks: REGIONAL_MACE_WEAPON_LINKS,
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
