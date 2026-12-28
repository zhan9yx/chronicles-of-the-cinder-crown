/**
 * @file src/content/packs/weapons_tools/regional_heavy_greatweapons/index.js
 * Standalone Cultural Regional Heavy Greatweapons Pack: pack_regional_heavy_greatweapons
 * 6 monumental micro-voxel two-handed greatweapons spanning:
 *   kingdom_morningstar, commonwealth_copperanvil, marches_ironthorn,
 *   neutral_steppe_nomad_khanate, cinder_abyss_cult, and concord_emerald_bough.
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
import { HEAVY_BUILDERS_A } from './heavyA.js';
import { HEAVY_BUILDERS_B } from './heavyB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_regional_heavy_greatweapons';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const GREATWEAPON_FACTION_LINKS = Object.freeze({
  hvy_morningstar_dawnbreaker_claymore: Object.freeze({
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    role: 'royal_claymore_greatsword',
    weaponClass: 'greatsword',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'morningstar_royal_vanguard',
    roleSummary: 'Regal Morningstar two-handed steel claymore greatsword with winged gilded sunburst crossguard, deep fuller, royal-blue wrapped grip, and faceted brass pommel.',
  }),
  hvy_copperanvil_furnace_greatmaul: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'dwarven_furnace_greatmaul',
    weaponClass: 'hammer',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'copperanvil_forge_breaker',
    roleSummary: 'Colossal Copperanvil Dwarven double-faced forged-iron and riveted-bronze war-maul inlaid with glowing amber forge-runes and iron-banded oak haft.',
  }),
  hvy_ironthorn_glacier_cleaver_greataxe: Object.freeze({
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    role: 'alpine_glacier_greataxe',
    weaponClass: 'greataxe',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'ironthorn_glacier_reaver',
    roleSummary: 'Heavy Ironthorn alpine double-bitted forged-iron battle greataxe edged with translucent-glaze frosted glacier blades and pale-cyan frost-sigil runes.',
  }),
  hvy_steppe_nomad_curved_nodachi_saber: Object.freeze({
    faction: 'neutral_steppe_nomad_khanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'steppe',
    role: 'steppe_cavalry_nodachi_saber',
    weaponClass: 'greatsword',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'steppe_khanate_shock_lancer',
    roleSummary: 'Long sweeping two-handed steppe cavalry war-saber with gilded bronze ring-pommel, crimson-and-ochre wrapped grip, and curved brass spine guard.',
  }),
  hvy_cinder_obsidian_executioner_blade: Object.freeze({
    faction: 'cinder_abyss_cult',
    polityId: 'marches_ironthorn',
    region: 'cinder_abyss',
    role: 'abyssal_obsidian_greatblade',
    weaponClass: 'greatsword',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'cinder_abyss_executioner',
    roleSummary: 'Jagged notched black-obsidian and blackened-iron Cinder Cult greatblade veined with glowing molten-orange ember cracks and horned iron guard.',
  }),
  hvy_silverwoods_heartwood_warstaff_maul: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'elven_heartwood_warstaff_maul',
    weaponClass: 'hammer',
    handedness: 'two_hand',
    tier: 'T3',
    recommendedBearer: 'silverwoods_bough_warden',
    roleSummary: 'Enchanted gnarled pale-birch and bronze-bound elven druid war-maul cradling an emerald-gold amber heartstone inside four forged crown prongs.',
  }),
});

export const REGIONAL_GREATWEAPON_SPECS = Object.freeze([
  // 1. Morningstar Dawnbreaker Claymore (kingdom_morningstar, T3, vs=0.014m)
  {
    id: 'hvy_morningstar_dawnbreaker_claymore',
    name: '晨星破晓王翼大剑',
    nameEn: 'Morningstar Dawnbreaker Winged Claymore',
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    race: 'human',
    tier: 'T3',
    weaponClass: 'greatsword',
    kind: 'greatsword',
    combat_set: '2h_greatsword',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.040,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '晨星王国御前重装骑士所持的仪制双手阔刃大剑，精锻菱面钢刃中央凿有深邃血槽，鎏金羽翼旭日护手两侧饰以经典四叶瓣收梢，深宝蓝金线缠柄配多面黄铜重球剑首。',
    tags: [
      'weapon',
      'greatsword',
      'claymore',
      'two_handed',
      'morningstar',
      'knight',
      'human',
      'tier_3',
      'regional_heavy_greatweapons',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.04, y: 0.08, z: -0.18 },
    stowEuler: [0, 0, 0.40],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'regional_claymore_dawn_cleave',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'greatsword',
      handedness: 'two_handed',
      damageDice: '2d6+2',
      damageType: 'slashing',
      enchantmentBonus: 2,
      buyPrice: 680,
      sellPrice: 340,
      weightKg: 3.4,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '展翼鎏金旭日护手与宝蓝缠柄的双手钢剑',
      passivePowers: ['深槽宽钢刃劈斩稳定且破甲力出众', '四叶瓣羽翼护手善于格架重兵冲撞'],
      inscriptionZh: '晨星升耀，剑辟长夜',
    },
  },

  // 2. Copperanvil Furnace Greatmaul (commonwealth_copperanvil, T3, vs=0.014m)
  {
    id: 'hvy_copperanvil_furnace_greatmaul',
    name: '铜砧炉心符文巨锤',
    nameEn: 'Copperanvil Furnace Rune-Inlaid Greatmaul',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T3',
    weaponClass: 'hammer',
    kind: 'hammer',
    combat_set: '2h_hammer',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.044,
    azimuthDeg: 38,
    elevationDeg: 20,
    lore: '铜砧联邦重炉卫队锻造的双面铸铁攻城战锤，厚重八角锤钟外箍铆钉黄铜铠带，双颊深嵌灼亮琥珀炉火符文，淬硬凸纹钢面足以震碎重甲堡门，铁箍橡木长柄稳固扎实。',
    tags: [
      'weapon',
      'greatmaul',
      'maul',
      'warhammer',
      'hammer',
      'two_handed',
      'copperanvil',
      'dwarf',
      'tier_3',
      'regional_heavy_greatweapons',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.05, y: 0.08, z: -0.20 },
    stowEuler: [0, 0, 0.36],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'regional_greatmaul_forge_slam',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'maul',
      handedness: 'two_handed',
      damageDice: '2d8+2',
      damageType: 'bludgeoning',
      enchantmentBonus: 2,
      buyPrice: 740,
      sellPrice: 370,
      weightKg: 8.6,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '嵌亮金炉火符文与铆钉铜带的双面重锤',
      passivePowers: ['重钟双面淬钢凸纹大幅提升对重甲顿击穿透', '炉心符文震落附加灼热冲击余波'],
      inscriptionZh: '铜砧万击，炉火永燃',
    },
  },

  // 3. Ironthorn Glacier Cleaver Greataxe (marches_ironthorn, T3, vs=0.014m)
  {
    id: 'hvy_ironthorn_glacier_cleaver_greataxe',
    name: '铁棘冰釉双刃巨斧',
    nameEn: 'Ironthorn Glacier-Edged Double Cleaver Greataxe',
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    race: 'human',
    tier: 'T3',
    weaponClass: 'greataxe',
    kind: 'greataxe',
    combat_set: '2h_greatsword',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.042,
    azimuthDeg: 36,
    elevationDeg: 18,
    lore: '铁棘边塞霜堡卫戍的双手重型双刃破冰战斧，乌黑锻铁斧眼浮刻苍青寒霜菱符，新月形阔翼由深蓝冰釉结晶铸成，外沿淬出锋利霜白冰晶刃弧，冬狼皮缠柄抵御凛冽雪风。',
    tags: [
      'weapon',
      'greataxe',
      'two_handed',
      'ironthorn',
      'alpine',
      'frost',
      'tier_3',
      'regional_heavy_greatweapons',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.05, y: 0.08, z: -0.19 },
    stowEuler: [0, 0, 0.38],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'regional_greataxe_glacier_rend',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'greataxe',
      handedness: 'two_handed',
      damageDice: '2d6+3',
      damageType: 'slashing',
      enchantmentBonus: 2,
      buyPrice: 720,
      sellPrice: 360,
      weightKg: 6.2,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '嵌苍青霜符与蓝釉冰刃的乌铁双刃巨斧',
      passivePowers: ['双月冰晶刃弧挥斩留存霜蚀迟缓裂口', '斧顶破冰尖棘可穿凿重盾与冻甲'],
      inscriptionZh: '铁棘镇寒，双翼裂冰',
    },
  },

  // 4. Steppe Nomad Curved Nodachi Saber (neutral_steppe_nomad_khanate, T3, vs=0.014m)
  {
    id: 'hvy_steppe_nomad_curved_nodachi_saber',
    name: '草原汗庭金背大弯刀',
    nameEn: 'Steppe Khanate Curved Nodachi War-Saber',
    faction: 'neutral_steppe_nomad_khanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'steppe',
    race: 'steppe_nomad',
    tier: 'T3',
    weaponClass: 'greatsword',
    kind: 'greatsword',
    combat_set: '2h_greatsword',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.040,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '草原汗庭重骑将领挥舞的修长双手大弯刀，弧形折叠钢刃前段宽扩成锋利骑战刀腹，背脊包覆雕齿黄铜护脊甲，刀柄交错缠绕绯红与赭金丝绳，尾缀鎏金镂空环首与双色流苏。',
    tags: [
      'weapon',
      'sword',
      'saber',
      'nodachi',
      'two_handed',
      'steppe',
      'khanate',
      'tier_3',
      'regional_heavy_greatweapons',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.04, y: 0.07, z: -0.18 },
    stowEuler: [0, 0, 0.44],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'regional_nodachi_sweep_slash',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'greatsword',
      handedness: 'two_handed',
      damageDice: '2d6+2',
      damageType: 'slashing',
      enchantmentBonus: 2,
      buyPrice: 660,
      sellPrice: 330,
      weightKg: 3.1,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带鎏金镂空环首与雕齿铜脊的修长弯刀',
      passivePowers: ['加长刀腹弧线兼顾鞍上横扫与步战劈砍', '黄铜护脊增强连环格架耐冲击力'],
      inscriptionZh: '金环掠风，弧锋断阵',
    },
  },

  // 5. Cinder Obsidian Executioner Blade (cinder_abyss_cult, T3, vs=0.014m)
  {
    id: 'hvy_cinder_obsidian_executioner_blade',
    name: '烬渊黑曜裂纹处刑剑',
    nameEn: 'Cinder Cult Obsidian Ember-Veined Executioner Blade',
    faction: 'cinder_abyss_cult',
    polityId: 'marches_ironthorn',
    region: 'cinder_abyss',
    race: 'cinder_cultist',
    tier: 'T3',
    weaponClass: 'greatsword',
    kind: 'greatsword',
    combat_set: '2h_greatsword',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.042,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '烬渊邪教处刑使所持的狰狞黑曜石重剑，宽厚火山玻璃剑身锯齿缺口纵横，赤橙余烬裂纹自护手邪眼一路蔓延至方头斩锋，双角乌铁护手与焚炉笼球剑首散发着不祥热辐射。',
    tags: [
      'weapon',
      'greatsword',
      'two_handed',
      'cinder',
      'obsidian',
      'executioner',
      'cult',
      'tier_3',
      'regional_heavy_greatweapons',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.05, y: 0.08, z: -0.19 },
    stowEuler: [0, 0, 0.39],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'regional_obsidian_ember_execute',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'greatsword',
      handedness: 'two_handed',
      damageDice: '2d8+1',
      damageType: 'slashing',
      enchantmentBonus: 2,
      buyPrice: 760,
      sellPrice: 380,
      weightKg: 5.8,
      requiredGuildPlateRank: 'C',
      appraisalDc: 17,
      maskedNameZh: '遍布赤橙余烬裂纹与角铁护手的缺口黑曜巨剑',
      passivePowers: ['锯齿火山玻璃刃口撕裂护甲并留下灼痛创伤', '角铁护手邪眼可短暂蓄积炽热斩威'],
      inscriptionZh: '余烬蚀骨，黑曜断罪',
    },
  },

  // 6. Silverwoods Heartwood Warstaff Maul (concord_emerald_bough, T3, vs=0.014m)
  {
    id: 'hvy_silverwoods_heartwood_warstaff_maul',
    name: '银林心木翠珀冠锤',
    nameEn: 'Silverwoods Heartwood Crowned Amber-Heart Maul',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T3',
    weaponClass: 'hammer',
    kind: 'hammer',
    combat_set: '2h_hammer',
    hand: 'two',
    primary_side: 'right',
    handedness: 'two_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.014,
    gripDiameterMeters: 0.040,
    azimuthDeg: 38,
    elevationDeg: 22,
    lore: '翠枝协约银林德鲁伊守卫锻造的盘根圣木战锤，微曲苍白银桦长柄盘绕翠釉藤纹与苔绿革握，顶端四道青铜包边枝爪拱起一盏镂空冠笼，稳稳托护着泛耀翠金辉光的琥珀林心石。',
    tags: [
      'weapon',
      'greatmaul',
      'maul',
      'warhammer',
      'greatstaff',
      'two_handed',
      'silverwoods',
      'emerald_bough',
      'elf',
      'tier_3',
      'regional_heavy_greatweapons',
    ],
    stowSocket: 'back.high',
    stowPos: { x: 0.05, y: 0.08, z: -0.19 },
    stowEuler: [0, 0, 0.35],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R', 'HAND_L', 'BACK_CENTER'],
    primaryActionId: 'regional_heartwood_bloom_slam',
    dndEquipment: {
      equipmentSlot: 'two_hand_melee',
      itemClass: 'maul',
      handedness: 'two_handed',
      damageDice: '2d6+3',
      damageType: 'bludgeoning',
      enchantmentBonus: 2,
      buyPrice: 700,
      sellPrice: 350,
      weightKg: 4.5,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '四道铜边白桦枝爪拱护翠金琥珀核的盘根巨锤',
      passivePowers: ['四向青铜爪肩既可重击亦能导引林心共鸣', '盘根桦柄天然轻盈灵巧便于连续舞动'],
      inscriptionZh: '心木长青，翠珀护林',
    },
  },
]);

export const REGIONAL_GREATWEAPON_IDS = Object.freeze(
  REGIONAL_GREATWEAPON_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...HEAVY_BUILDERS_A,
  ...HEAVY_BUILDERS_B,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedGreatweapon(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing greatweapon builder for "${spec.id}" in ${PACK_ID}`);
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

for (const spec of REGIONAL_GREATWEAPON_SPECS) {
  const finalized = getFinalizedGreatweapon(spec);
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
 * Exact geometrically derived armory socket specifications for all 6 regional heavy greatweapons.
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

function materializeGreatweaponEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = GREATWEAPON_FACTION_LINKS[spec.id];

  const primarySocketId = spec.primary_side === 'left' ? 'grip.L' : 'grip.R';
  const primaryBoneId = spec.primary_side === 'left' ? 'hand.L' : 'hand.R';
  const secondarySocketId = spec.primary_side === 'left' ? 'grip.R' : 'grip.L';
  const secondaryBoneId = spec.primary_side === 'left' ? 'hand.R' : 'hand.L';

  const primaryPos = {
    x: sock.grip_m[0],
    y: sock.grip_m[1],
    z: sock.grip_m[2],
  };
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
    weaponClass: spec.weaponClass,
    handedness: 'two_hand',
    gripMode: 'two_hand',
    delivery: 'melee_heavy',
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
    const finalized = getFinalizedGreatweapon(spec);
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
    const finalized = getFinalizedGreatweapon(spec);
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
          maskedLoreZh: '器型宏伟、配重考究的双手重型地域制式兵刃，经公会鉴定即可辨明真名与属性。',
          apparentRarity: 'rare',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '锋刃与长柄间沉凝着鲜明地域锻造威势与平衡工艺',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: spec.region === 'cinder_abyss' ? 'cursed' : 'neutral',
          trueRarity: 'very_rare',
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
  REGIONAL_GREATWEAPON_SPECS.map((spec) => materializeGreatweaponEntry(spec))
);

export const REGIONAL_GREATWEAPON_ENTRIES = ENTRIES;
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
    greatweaponFactionLinks: GREATWEAPON_FACTION_LINKS,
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
