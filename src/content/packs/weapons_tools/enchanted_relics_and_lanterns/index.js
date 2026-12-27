/**
 * @file src/content/packs/weapons_tools/enchanted_relics_and_lanterns/index.js
 * Standalone Cultural Off-Hand Exploration Lanterns, Censers & Arcane Focus Orbs Pack:
 *   pack_enchanted_relics_and_lanterns
 * 6 museum-grade equippable off-hand catalysts spanning:
 *   kingdom_morningstar, sunken_bell_order, silver_spire_academy,
 *   concord_emerald_bough, commonwealth_copperanvil, and underdark_drow_enclave.
 *
 * Strictly zero Three.js imports, zero matte_voxel fallbacks, zero static fluids,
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
import { RELIC_BUILDERS_A } from './relicsA.js';
import { RELIC_BUILDERS_B } from './relicsB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_enchanted_relics_and_lanterns';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const OFFHAND_RELIC_LINKS = Object.freeze({
  off_morningstar_dawn_storm_lantern: Object.freeze({
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    role: 'dawn_guard_storm_lantern',
    weaponClass: 'lantern',
    handedness: 'off_hand',
    tier: 'T2',
    recommendedBearer: 'morningstar_gatewatch_scout',
    roleSummary: 'Equippable brass-and-iron storm lantern with open-barred Fresnel cage, arched leather-wrapped top bail handle, royal blue enamel sun medallion, and blazing warm amber flame core.',
  }),
  off_sunken_bell_plague_censer: Object.freeze({
    faction: 'sunken_bell_order',
    polityId: 'neutral_mistfen_apothecary_coven',
    region: 'mistfen_sunken_bell',
    role: 'abbey_ward_plague_censer',
    weaponClass: 'focus',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'sunken_bell_quarantine_friar',
    roleSummary: 'Swinging verdigris-bronze abbey incense censer suspended by triple forged chains from a rigid iron T-bar grip, featuring a perforated gothic bell-dome radiating pale-jade sacred glow.',
  }),
  off_silver_spire_astral_armillary_orb: Object.freeze({
    faction: 'silver_spire_academy',
    polityId: 'neutral_astral_monastic_order',
    region: 'silver_spire',
    role: 'academy_celestial_armillary_focus',
    weaponClass: 'focus',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'silver_spire_astromancer',
    roleSummary: 'Gilded brass hand-held celestial astrolabe orb with 6-connected 2-vox meridian, horizon, and tilted ecliptic rings cradling a blazing cerulean octahedral starlight crystal.',
  }),
  off_emeraldbough_spirit_bloom_totem: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'druid_spirit_bloom_totem',
    weaponClass: 'focus',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'silverwoods_circle_druid',
    roleSummary: 'Carved twisted pale-birch woodland druid focus totem cradling a radiant emerald-gold spirit blossom inside four sweeping leaf tendrils and a crowning woodland bud halo.',
  }),
  off_copperanvil_deepdelve_miners_lamp: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'dwarven_deepdelve_safety_lamp',
    weaponClass: 'lantern',
    handedness: 'off_hand',
    tier: 'T2',
    recommendedBearer: 'copperanvil_tunnel_delver',
    roleSummary: 'Riveted dwarven copper-and-iron caged safety lamp with golden-brass heat hood, parabolic mirror-steel reflector shield, rear leather D-grip handle, and blazing warm amber mantle.',
  }),
  off_drow_abyssal_soul_chalice: Object.freeze({
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    role: 'underdark_spider_rib_soul_chalice',
    weaponClass: 'focus',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'drow_ritual_arcanist',
    roleSummary: 'Faceted obsidian and wrought-silver Underdark spider-rib ritual focus chalice with spidersilk grip stem, spider-eye knop, and dry bowl hearth radiating towering violet astral fire.',
  }),
});

export const ENCHANTED_RELIC_SPECS = Object.freeze([
  // 1. Morningstar Dawn Storm Lantern (kingdom_morningstar, T2, vs=0.011m)
  {
    id: 'off_morningstar_dawn_storm_lantern',
    name: '晨星破晓黄铜防风提灯',
    nameEn: 'Morningstar Dawn Brass-and-Iron Storm Lantern',
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    race: 'human',
    tier: 'T2',
    weaponClass: 'lantern',
    // Note: round5-armory.mjs does not yet define a dedicated 'lantern'/'focus' class,
    // so tags include 'off_hand_shield' for clean off-hand armory slot routing while
    // weaponMeta.weaponClass stays 'lantern' and equipmentMeta.itemClass stays 'storm_lantern'.
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '晨星王国城防夜巡与荒野斥候配发的黄铜包铁防风提灯，灯座嵌有王室深蓝珐琅日徽与加油铜阀，镂空铁笼内镶菲涅尔透镜环并燃起炽亮暖金琥珀灯焰，顶配皮缠锻铁提梁。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'lantern',
      'storm_lantern',
      'morningstar',
      'exploration',
      'tier_2',
      'enchanted_relics_and_lanterns',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: -0.04, z: -0.02 },
    stowEuler: [0.08, -1.570796, 0.06],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'relic_lantern_raise_light',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'storm_lantern',
      handedness: 'off_hand',
      damageDice: '1d4',
      damageType: 'fire',
      acBonus: 0,
      enchantmentBonus: 1,
      buyPrice: 140,
      sellPrice: 70,
      weightKg: 1.35,
      requiredGuildPlateRank: 'D',
      appraisalDc: 12,
      maskedNameZh: '带蓝釉徽记与皮缠铁梁的敞笼黄铜防风灯',
      passivePowers: ['在暴雨与强风中稳定投射温暖琥珀照明光域', '可借王室破晓铭文驱散低阶阴影潜行'],
      inscriptionZh: '铁笼守焰，晨芒长明',
    },
  },

  // 2. Sunken Bell Plague Censer (sunken_bell_order, T3, vs=0.011m)
  {
    id: 'off_sunken_bell_plague_censer',
    name: '沉钟教团青铜绿锈驱疫香炉',
    nameEn: 'Sunken Bell Verdigris-Bronze Plague Censer',
    faction: 'sunken_bell_order',
    polityId: 'neutral_mistfen_apothecary_coven',
    region: 'mistfen_sunken_bell',
    race: 'human',
    tier: 'T3',
    weaponClass: 'focus',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.036,
    azimuthDeg: 30,
    elevationDeg: 18,
    lore: '沉钟修会巡疫修士持诵的青铜绿锈吊钟香炉，三重熟铁与黄铜链索悬于横梁握把之下，镂空哥特钟穹点缀白骨祷珠，炉心散发清冷明亮的苍翡翠幽光驱散腐雾。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'censer',
      'sunken_bell',
      'exploration',
      'tier_3',
      'enchanted_relics_and_lanterns',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.19, y: -0.05, z: -0.02 },
    stowEuler: [0.06, -1.570796, 0.08],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'relic_censer_swing_ward',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+1',
      damageType: 'radiant',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 410,
      sellPrice: 205,
      weightKg: 1.85,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '悬于铁横梁下且透出翡翠微光的镂空绿锈铜钟',
      passivePowers: ['幽绿圣香可显著提升瘴气毒雾与亡灵诅咒抗性', '挥荡三重铜铁锁链释放净化涟漪'],
      inscriptionZh: '钟烟散疫，翠火安魂',
    },
  },

  // 3. Silver Spire Astral Armillary Orb (silver_spire_academy, T3, vs=0.010m)
  {
    id: 'off_silver_spire_astral_armillary_orb',
    name: '银尖塔鎏金星穹浑仪法球',
    nameEn: 'Silver Spire Gilded Astral Armillary Orb',
    faction: 'silver_spire_academy',
    polityId: 'neutral_astral_monastic_order',
    region: 'silver_spire',
    race: 'scholar',
    tier: 'T3',
    weaponClass: 'focus',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.032,
    azimuthDeg: 34,
    elevationDeg: 20,
    lore: '银尖塔观星学院秘制的掌中浑天仪奥术法球，靛革缠金手把承托双正交子午铜环、地平刻度圈与倾斜精钢黄道带，中心极轴牢牢拱卫一枚耀眼湛蓝星芒八面晶核。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'armillary_orb',
      'silver_spire',
      'astral',
      'tier_3',
      'enchanted_relics_and_lanterns',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.0, z: 0.0 },
    stowEuler: [0.10, -1.570796, -0.08],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'relic_armillary_align_star',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+2',
      damageType: 'force',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 495,
      sellPrice: 248,
      weightKg: 1.45,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '铜环套合且中央嵌有湛蓝星晶的掌持浑仪',
      passivePowers: ['三轴交错铜环精准校准奥术弹道与预言法阵', '地平蓝宝指针在地下遗迹恒指星北方位'],
      inscriptionZh: '黄道循星，澄芒导法',
    },
  },

  // 4. Emeraldbough Spirit Bloom Totem (concord_emerald_bough, T3, vs=0.010m)
  {
    id: 'off_emeraldbough_spirit_bloom_totem',
    name: '翠枝银桦灵蕊缠藤图腾',
    nameEn: 'Emeraldbough Pale-Birch Spirit Bloom Totem',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T3',
    weaponClass: 'focus',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.032,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '翠枝协约古林德鲁伊雕琢的双绞苍白银桦法器图腾，根足盘结苔藓与金箍，四道苍翠藤枝如莲瓣般向外舒展合抱，护佑中央炽亮流转的翡翠琥珀灵花蕊心。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'totem',
      'druid_focus',
      'silverwoods',
      'emerald_bough',
      'tier_3',
      'enchanted_relics_and_lanterns',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.17, y: 0.01, z: -0.02 },
    stowEuler: [0.06, -1.570796, -0.10],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'relic_totem_bloom_channel',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+1',
      damageType: 'radiant',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 450,
      sellPrice: 225,
      weightKg: 1.05,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '双股白桦藤笼怀抱金绿发光花蕊的林间图腾',
      passivePowers: ['林灵花蕊在月下散发生机暖辉并滋养治疗法术', '翡翠藤笼可感知附近受污染植物与地脉异动'],
      inscriptionZh: '双桦绕翠，灵蕊生光',
    },
  },

  // 5. Copperanvil Deepdelve Miners Lamp (commonwealth_copperanvil, T2, vs=0.011m)
  {
    id: 'off_copperanvil_deepdelve_miners_lamp',
    name: '铜砧深矿铆铁聚光安全灯',
    nameEn: 'Copperanvil Riveted Deepdelve Safety Miners Lamp',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T2',
    weaponClass: 'lantern',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.038,
    azimuthDeg: 36,
    elevationDeg: 18,
    lore: '铜砧联邦深井矿工与地城先遣队信赖的重型红铜安全矿灯，八角油箱铆固铁箍与铁砧徽饰，背后拱起抛物面精钢聚光反光罩与皮缠D型把柄，顶覆黄铜散热罩护住炽白琥珀灯芯。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'lantern',
      'miners_lamp',
      'copperanvil',
      'dwarf',
      'exploration',
      'tier_2',
      'enchanted_relics_and_lanterns',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.19, y: -0.02, z: -0.02 },
    stowEuler: [0, -1.570796, 0.04],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'relic_lamp_focus_beam',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'miners_lamp',
      handedness: 'off_hand',
      damageDice: '1d4+1',
      damageType: 'bludgeoning',
      acBonus: 0,
      enchantmentBonus: 1,
      buyPrice: 175,
      sellPrice: 88,
      weightKg: 2.15,
      requiredGuildPlateRank: 'D',
      appraisalDc: 13,
      maskedNameZh: '带钢制反光罩与后置D型把柄的铆钉红铜矿灯',
      passivePowers: ['凹面精钢反光盾将灯焰聚成远射矿道探照光束', '防爆铜网罩可在易燃沼气矿层中发出预警色偏'],
      inscriptionZh: '铜甲锁焰，深井无夜',
    },
  },

  // 6. Drow Abyssal Soul Chalice (underdark_drow_enclave, T3, vs=0.010m)
  {
    id: 'off_drow_abyssal_soul_chalice',
    name: '幽夜黑曜蛛骨冥火圣爵',
    nameEn: 'Drow Obsidian Spider-Rib Abyssal Soul Chalice',
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    race: 'drow',
    tier: 'T3',
    weaponClass: 'focus',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.030,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '幽暗地域黑暗精灵密仪司祭执掌的黑曜石圣爵法器，六根凌厉熟银蛛骨护肋自杯肩破空拱起，蛛丝缠柄与紫眼节珠下镇稳四足，干涸石杯内终年跃动炽烈幽紫星魂冥火。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'chalice',
      'underdark',
      'drow',
      'tier_3',
      'enchanted_relics_and_lanterns',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.17, y: 0.01, z: -0.02 },
    stowEuler: [0.06, -1.570796, -0.06],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'relic_chalice_invoke_soulfire',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+2',
      damageType: 'necrotic',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 485,
      sellPrice: 242,
      weightKg: 1.55,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '六银蛛骨护持紫焰跳动的棱面黑曜石高脚爵',
      passivePowers: ['幽紫星魂冥火照亮暗域并增幅暗影系施法效能', '蛛骨熟银护肋可在施法被打断时泄去反噬魔力'],
      inscriptionZh: '曜杯承焰，银骨镇魂',
    },
  },
]);

export const ENCHANTED_RELIC_IDS = Object.freeze(
  ENCHANTED_RELIC_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...RELIC_BUILDERS_A,
  ...RELIC_BUILDERS_B,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedRelic(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing relic builder for "${spec.id}" in ${PACK_ID}`);
  }
  const sculpted = builder(spec.voxelSizeMeters);
  const prePruneComponents = countConnectedComponents(sculpted.grid);
  const prePruneSolid = computeOccupiedGridBounds(sculpted.grid).solidVoxels;

  const baseFinalized = finalizeWeaponGrid(sculpted, {
    ...spec,
    kind: 'focus',
  });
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

for (const spec of ENCHANTED_RELIC_SPECS) {
  const finalized = getFinalizedRelic(spec);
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
 * Exact geometrically derived armory socket specifications for all 6 off-hand lanterns & focuses.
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

function materializeRelicEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = OFFHAND_RELIC_LINKS[spec.id];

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
    primarySocket: 'grip.L',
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
    damageDice: dnd.damageDice || null,
    damageType: dnd.damageType || null,
    acBonus: dnd.acBonus ?? 0,
    enchantmentBonus: dnd.enchantmentBonus,
    buyPrice: dnd.buyPrice,
    sellPrice: dnd.sellPrice,
    weightKg: dnd.weightKg,
    requiredGuildPlateRank: dnd.requiredGuildPlateRank,
  });

  const handGripSocket = Object.freeze({
    socketId: 'grip.L',
    parentBoneId: 'hand.L',
    position: Object.freeze({
      x: sock.grip_m[0],
      y: sock.grip_m[1],
      z: sock.grip_m[2],
    }),
    rotation: attachmentProfile.primaryGrip.rotation,
  });

  const castOrigin = Object.freeze({
    x: sock.tip_m[0],
    y: sock.tip_m[1],
    z: sock.tip_m[2],
  });

  const tipSocket = Object.freeze({
    socketId: 'tip',
    parentBoneId: 'hand.L',
    position: castOrigin,
    direction: normalizeVec3(spec.tipDir),
  });

  const weaponMeta = Object.freeze({
    weaponClass: spec.weaponClass,
    handedness: 'off_hand',
    gripMode: 'one_hand',
    delivery: 'magic',
    gripDiameterMeters: spec.gripDiameterMeters,
    handGripSocket,
    secondaryGripSocket: null,
    tipSocket,
    castOrigin,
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
    const finalized = getFinalizedRelic(spec);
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
    const finalized = getFinalizedRelic(spec);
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
          maskedLoreZh: '兼具照明指引与秘仪导流效用的副手探索圣物，经公会鉴定即可辨明真名与属性。',
          apparentRarity: spec.tier === 'T3' ? 'rare' : 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '核心辉光稳固纯净，外笼铸纹暗含城邦密仪工艺',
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
            damageDice: dnd.damageDice || null,
            damageType: dnd.damageType || null,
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
  ENCHANTED_RELIC_SPECS.map((spec) => materializeRelicEntry(spec))
);

export const ENCHANTED_RELIC_ENTRIES = ENTRIES;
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
    offhandRelicLinks: OFFHAND_RELIC_LINKS,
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
