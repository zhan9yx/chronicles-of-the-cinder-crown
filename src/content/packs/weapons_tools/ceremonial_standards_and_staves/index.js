/**
 * @file src/content/packs/weapons_tools/ceremonial_standards_and_staves/index.js
 * Standalone Cultural Regional Polearms, Halberds & Glaives Pack: pack_ceremonial_standards_and_staves
 * 6 museum-grade micro-voxel regional polearms (vs = 0.014m) spanning:
 *   kingdom_morningstar, commonwealth_copperanvil, concord_emerald_bough,
 *   black_sail_brotherhood, marches_ironthorn, and underdark_drow_enclave.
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
import { POLEARM_BUILDERS_A } from './polearmsA.js';
import { POLEARM_BUILDERS_B } from './polearmsB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_ceremonial_standards_and_staves';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const POLEARM_FACTION_LINKS = Object.freeze({
  pol_morningstar_sunblade_halberd: Object.freeze({
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    role: 'knightly_sunblade_halberd',
    weaponClass: 'polearm',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'morningstar_sunblade_halberdier',
    roleSummary: 'Morningstar forged-steel crescent axe, hooked back-beak, gilded sunburst medallion, and spear-spike knight halberd with pleated crimson silk collar tassel.',
  }),
  pol_copperanvil_runic_forge_bardiche: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'dwarven_runic_bardiche',
    weaponClass: 'polearm',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'copperanvil_foundry_guard',
    roleSummary: 'Copperanvil Dwarven sweeping bronze-riveted crescent iron bardiche poleaxe with open tang arch, glowing amber emissive_rune fuller, rear hammer-poll, and banded hearth-oak haft.',
  }),
  pol_silverwoods_moonleaf_glaive: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'elven_moonleaf_glaive',
    weaponClass: 'polearm',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'silverwoods_glade_warden',
    roleSummary: 'Emeraldbough graceful S-curved silver-steel and emerald-glaze inlaid elven glaive mounted on a pale-birch shaft coiled with helical golden vine filigree and sage silk streamers.',
  }),
  pol_blacksail_boarding_harpoon_pike: Object.freeze({
    faction: 'black_sail_brotherhood',
    polityId: 'kingdom_greyharbor_south',
    region: 'blacksail',
    role: 'corsair_boarding_harpoon_pike',
    weaponClass: 'polearm',
    handedness: 'two_hand',
    tier: 'T2',
    recommendedBearer: 'blacksail_whaler_boarder',
    roleSummary: 'Black Sail barbed forged-iron whaler boarding harpoon-pike wrapped with hemp deck-cord over tarred leather, trailing rigging tail, and sweeping brass anchor fluke cross-guard.',
  }),
  pol_ironthorn_glacial_partisan_spear: Object.freeze({
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    role: 'alpine_glacial_partisan',
    weaponClass: 'polearm',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'ironthorn_frost_lancer',
    roleSummary: 'Ironthorn alpine winged-blade partisan war-spear featuring faceted translucent-glaze frosted edges, ice-crystal hawkwings, and glowing pale-cyan emissive_rune frost sigil.',
  }),
  pol_drow_obsidian_trident_scourge: Object.freeze({
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    role: 'drow_obsidian_trident_glaive',
    weaponClass: 'polearm',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'drow_arachne_champion',
    roleSummary: 'Underdark forked obsidian-and-wrought-silver Drow tri-prong war-glaive with curved flanking scythe prongs, silver web yoke, and blazing violet emissive_rune spiderweb centerpiece.',
  }),
});

export const POLEARM_SPECS = Object.freeze([
  // 1. Morningstar Sunblade Halberd (kingdom_morningstar, T3, vs = 0.014m)
  {
    id: 'pol_morningstar_sunblade_halberd',
    name: '晨星耀日戟刃战戟',
    nameEn: 'Morningstar Sunblade Knight Halberd',
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    race: 'human',
    tier: 'T3',
    weaponClass: 'polearm',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.038,
    azimuthDeg: 36,
    elevationDeg: 18,
    lore: '晨星王国王庭戟手仪仗与战阵兼备的长柄战戟，宽阔新月锻钢斧刃配雕金耀日圆徽，背侧弯钩破甲鸟喙凛冽冷峻，顶置棱面长枪尖锋，颈部垂饰绯红真丝褶皱缨穗。',
    tags: [
      'weapon',
      'halberd',
      'polearm',
      'two_handed',
      'morningstar',
      'knight',
      'tier_3',
      'ceremonial_standards_and_staves',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.06, y: 0.08, z: -0.18 },
    stowEuler: [0, 0, 0.34],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'polearm_halberd_cleave',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'halberd',
      handedness: 'two_handed',
      damageDice: '1d10+2',
      damageType: 'slashing',
      rangeMeters: 3.1,
      enchantmentBonus: 2,
      buyPrice: 520,
      sellPrice: 260,
      weightKg: 3.4,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '嵌耀日金徽与绯红丝缨的新月锻钢战戟',
      passivePowers: ['弯钩背喙对重甲骑士具备破甲穿刺优势', '长柄棱锋枪尖稳固防线迎击冲锋骑兵'],
      inscriptionZh: '晨曦耀甲，戟定山河',
    },
  },

  // 2. Copperanvil Runic Forge Bardiche (commonwealth_copperanvil, T3, vs = 0.014m)
  {
    id: 'pol_copperanvil_runic_forge_bardiche',
    name: '铜砧符火宽月长斧',
    nameEn: 'Copperanvil Runic Forge Bardiche',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T3',
    weaponClass: 'polearm',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.042,
    azimuthDeg: 38,
    elevationDeg: 18,
    lore: '铜砧联邦铸炉卫队所持的矮人重型宽月长柄斧，弧形厚锻铁刃以青铜铆钉双点锁死于箍铁橡木粗杆之上，刃腹镂空凹槽流淌炽亮琥珀符火，背置方形锤砧配重击首。',
    tags: [
      'weapon',
      'bardiche',
      'polearm',
      'two_handed',
      'copperanvil',
      'dwarf',
      'tier_3',
      'ceremonial_standards_and_staves',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.05, y: 0.08, z: -0.19 },
    stowEuler: [0, 0, 0.36],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'polearm_bardiche_hew',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'bardiche',
      handedness: 'two_handed',
      damageDice: '1d12+2',
      damageType: 'slashing',
      rangeMeters: 2.8,
      enchantmentBonus: 2,
      buyPrice: 560,
      sellPrice: 280,
      weightKg: 4.9,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '青铜铆箍箍定发光琥珀槽的厚刃宽月长斧',
      passivePowers: ['炽亮琥珀符火血槽附加灼热斩击威力', '背置锻铁锤砧平衡挥劈重心并可破盾击晕'],
      inscriptionZh: '炉火淬月，百铆不催',
    },
  },

  // 3. Silverwoods Moonleaf Glaive (concord_emerald_bough, T3, vs = 0.014m)
  {
    id: 'pol_silverwoods_moonleaf_glaive',
    name: '银林月叶碧嵌长刀',
    nameEn: 'Silverwoods Moonleaf Emerald Glaive',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T3',
    weaponClass: 'polearm',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.036,
    azimuthDeg: 36,
    elevationDeg: 18,
    lore: '翠枝协约银林护林卫所佩的反曲长柄月叶刀，银钢弧刃薄若新月却柔韧锋锐，刃身嵌琢碧玉翠釉叶脉与宝石，淡色银桦长杆盘绕鎏金藤蔓纹饰并垂挂苍翠丝带。',
    tags: [
      'weapon',
      'glaive',
      'polearm',
      'two_handed',
      'silverwoods',
      'emerald_bough',
      'elf',
      'tier_3',
      'ceremonial_standards_and_staves',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.04, y: 0.08, z: -0.17 },
    stowEuler: [0, 0, 0.30],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'polearm_glaive_arc',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'glaive',
      handedness: 'two_handed',
      damageDice: '1d10+2',
      damageType: 'slashing',
      rangeMeters: 3.2,
      enchantmentBonus: 2,
      buyPrice: 540,
      sellPrice: 270,
      weightKg: 2.6,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '银桦盘金藤并嵌碧釉叶脉的反曲长刀',
      passivePowers: ['修长反曲刃身带来流畅连斩与格挡偏移', '碧玉叶槽共鸣自然之力减轻挥舞耗力'],
      inscriptionZh: '银月挽枝，翠叶断风',
    },
  },

  // 4. Black Sail Boarding Harpoon Pike (black_sail_brotherhood, T2, vs = 0.014m)
  {
    id: 'pol_blacksail_boarding_harpoon_pike',
    name: '黑帆锚护倒刺鱼叉矛',
    nameEn: 'Blacksail Anchor-Guard Boarding Harpoon Pike',
    faction: 'black_sail_brotherhood',
    polityId: 'kingdom_greyharbor_south',
    region: 'blacksail',
    race: 'pirate',
    tier: 'T2',
    weaponClass: 'polearm',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.040,
    azimuthDeg: 36,
    elevationDeg: 18,
    lore: '黑帆兄弟会捕鲸手与跳帮悍匪常用的重型倒刺鱼叉长矛，盐蚀沉船橡木杆身密缠粗麻甲板缆绳与焦油皮握，护手铸成双臂外扩黄铜船锚爪形，锋顶设双层倒钩熟铁矛头。',
    tags: [
      'weapon',
      'harpoon',
      'pike',
      'polearm',
      'two_handed',
      'blacksail',
      'pirate',
      'tier_2',
      'ceremonial_standards_and_staves',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.06, y: 0.07, z: -0.18 },
    stowEuler: [0, 0, 0.32],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'polearm_harpoon_thrust',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'pike',
      handedness: 'two_handed',
      damageDice: '1d10+1',
      damageType: 'piercing',
      rangeMeters: 3.1,
      enchantmentBonus: 1,
      buyPrice: 270,
      sellPrice: 135,
      weightKg: 3.8,
      requiredGuildPlateRank: 'D',
      appraisalDc: 13,
      maskedNameZh: '缠绕麻缆配黄铜船锚护手的双倒刺鱼叉矛',
      passivePowers: ['双层熟铁倒刺擅长勾拽甲板缆索与敌盾', '黄铜锚爪护手可卡锁对方长兵并反震脱手'],
      inscriptionZh: '锚定狂澜，钩裂巨鲸',
    },
  },

  // 5. Ironthorn Glacial Partisan Spear (marches_ironthorn, T3, vs = 0.014m)
  {
    id: 'pol_ironthorn_glacial_partisan_spear',
    name: '铁棘霜翼符纹宽刃矛',
    nameEn: 'Ironthorn Glacial Winged Partisan Spear',
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    race: 'human',
    tier: 'T3',
    weaponClass: 'polearm',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.038,
    azimuthDeg: 36,
    elevationDeg: 18,
    lore: '铁棘边塞雪堡重矛方阵的制式翼刃宽矛，两侧高扬鹰翼状结晶护翼裹覆半透霜釉利锋，冷铁矛芯嵌有冰青色符文徽印，黑灰寒蜡木长杆尾缀冰爪踏鞋。',
    tags: [
      'weapon',
      'partisan',
      'spear',
      'polearm',
      'two_handed',
      'ironthorn',
      'alpine',
      'tier_3',
      'ceremonial_standards_and_staves',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.05, y: 0.08, z: -0.18 },
    stowEuler: [0, 0, 0.34],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'polearm_partisan_thrust',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'partisan',
      handedness: 'two_handed',
      damageDice: '1d10+2',
      damageType: 'piercing',
      rangeMeters: 3.1,
      enchantmentBonus: 2,
      buyPrice: 530,
      sellPrice: 265,
      weightKg: 3.5,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '双翼镶半透冰釉锋刃与冰青符印的宽刃长矛',
      passivePowers: ['鹰翼霜刃可稳固格挡劈斩并撕裂近敌甲隙', '冰青符文徽印为突刺注入寒霜迟滞效应'],
      inscriptionZh: '翼扼雪关，寒锋止步',
    },
  },

  // 6. Drow Obsidian Trident Scourge (underdark_drow_enclave, T3, vs = 0.014m)
  {
    id: 'pol_drow_obsidian_trident_scourge',
    name: '幽夜黑曜蛛网三叉戟',
    nameEn: 'Drow Obsidian Web-Core Trident Scourge',
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    race: 'drow',
    tier: 'T3',
    weaponClass: 'polearm',
    kind: 'spear',
    combat_set: 'polearm_spear',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.038,
    azimuthDeg: 36,
    elevationDeg: 18,
    lore: '幽暗地域黑暗精灵精英近卫所执的三叉曜石战戟，主刺两侧探出弧弯黑曜镰刃，熟银蛛足叉架间织缀炽亮幽紫蛛网符文核心，黑曜脊杆缠绕螺旋熟银丝与银紫蛛丝流苏。',
    tags: [
      'weapon',
      'trident',
      'glaive',
      'polearm',
      'two_handed',
      'underdark',
      'drow',
      'tier_3',
      'ceremonial_standards_and_staves',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.06, y: 0.08, z: -0.18 },
    stowEuler: [0, 0, 0.34],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'polearm_trident_rend',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'trident',
      handedness: 'two_handed',
      damageDice: '1d10+2',
      damageType: 'piercing',
      rangeMeters: 3.1,
      enchantmentBonus: 2,
      buyPrice: 590,
      sellPrice: 295,
      weightKg: 3.2,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '嵌幽紫发光蛛网核与弯刃叉翼的黑银三叉戟',
      passivePowers: ['三叉黑曜弯刃擅长勾锁并缴械敌人兵刃', '幽紫蛛网核心散发暗影震荡附加暗蚀伤害'],
      inscriptionZh: '银丝缚影，三刃噬光',
    },
  },
]);

export const POLEARM_IDS = Object.freeze(POLEARM_SPECS.map((s) => s.id));

const BUILDERS_BY_ID = Object.freeze({
  ...POLEARM_BUILDERS_A,
  ...POLEARM_BUILDERS_B,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedPolearm(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing polearm builder for "${spec.id}" in ${PACK_ID}`);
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

for (const spec of POLEARM_SPECS) {
  const finalized = getFinalizedPolearm(spec);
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
 * Exact geometrically derived armory socket specifications for all 6 regional polearms.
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

function materializePolearmEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = POLEARM_FACTION_LINKS[spec.id];

  const primarySocketId = 'grip.R';
  const primaryBoneId = 'hand.R';
  const primaryPos = {
    x: sock.grip_m[0],
    y: sock.grip_m[1],
    z: sock.grip_m[2],
  };

  const secondarySocketId = 'grip.L';
  const secondaryBoneId = 'hand.L';
  const secondaryPos = {
    x: sock.secondary_m[0],
    y: sock.secondary_m[1],
    z: sock.secondary_m[2],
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
    secondarySocket: secondarySocketId,
    secondaryPos,
    secondaryEuler: spec.primaryEuler,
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

  const secondaryGripSocket = Object.freeze({
    socketId: secondarySocketId,
    parentBoneId: secondaryBoneId,
    position: Object.freeze({
      x: sock.secondary_m[0],
      y: sock.secondary_m[1],
      z: sock.secondary_m[2],
    }),
    rotation: attachmentProfile.secondaryGrip.rotation,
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
    weaponClass: 'polearm',
    handedness: 'two_hand',
    gripMode: 'two_hand',
    delivery: 'melee_reach',
    gripDiameterMeters: spec.gripDiameterMeters,
    handGripSocket,
    secondaryGripSocket,
    tipSocket,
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
    const finalized = getFinalizedPolearm(spec);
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
    const finalized = getFinalizedPolearm(spec);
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
          maskedLoreZh: '兼具鲜明地域军工形制与长柄重心校准的精工兵刃，经公会鉴定即可辨明真名与属性。',
          apparentRarity: spec.tier === 'T3' ? 'rare' : 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '柄箍与刃颈受力均衡，铭纹间隐含古制军阵工艺',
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
  POLEARM_SPECS.map((spec) => materializePolearmEntry(spec))
);

export const CEREMONIAL_POLEARM_ENTRIES = ENTRIES;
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
    polearmFactionLinks: POLEARM_FACTION_LINKS,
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
