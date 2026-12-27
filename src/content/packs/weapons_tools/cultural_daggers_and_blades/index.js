/**
 * @file src/content/packs/weapons_tools/cultural_daggers_and_blades/index.js
 * Standalone Cultural Regional Daggers, Scimitars & Agile Blades Pack:
 *   pack_cultural_daggers_and_blades
 * 6 museum-grade micro-voxel agile blades spanning:
 *   kingdom_morningstar, neutral_steppe_nomad_khanate, concord_emerald_bough,
 *   black_sail_brotherhood, underdark_drow_enclave, and commonwealth_copperanvil.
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
import { BLADE_BUILDERS_A } from './bladesA.js';
import { BLADE_BUILDERS_B } from './bladesB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_cultural_daggers_and_blades';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const BLADE_FACTION_LINKS = Object.freeze({
  bld_morningstar_gilded_parrying_dagger: Object.freeze({
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    role: 'royal_main_gauche_parrying_dagger',
    weaponClass: 'dagger',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'morningstar_court_duelist',
    roleSummary: 'Royal forged-steel main-gauche parrying dagger with sweeping pierced-brass basket guard, diamond-section fuller blade, ruby cabochon trim, and crimson leather grip.',
  }),
  bld_desert_curved_sun_scimitar: Object.freeze({
    faction: 'neutral_steppe_nomad_khanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'desert_steppe',
    role: 'desert_shamshir_scimitar',
    weaponClass: 'scimitar',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'khanate_dune_outrider',
    roleSummary: 'Deeply curved gleaming Damascus shamshir scimitar with turquoise-glaze and gilded crescent crossguard, hooked gold hawk-head pommel, and inlaid spine sun-scroll.',
  }),
  bld_silverwoods_twin_vine_leafblade: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'elven_vine_leafblade_shortsword',
    weaponClass: 'sword',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'silverwoods_canopy_bladedancer',
    roleSummary: 'Graceful S-curved elven silver-steel leaf shortsword with sculpted emerald-leaf crossguard, pale-birch helical vine grip, and glowing emerald rune spine inlay.',
  }),
  bld_blacksail_basket_boarding_cutlass: Object.freeze({
    faction: 'black_sail_brotherhood',
    polityId: 'kingdom_greyharbor_south',
    region: 'blacksail',
    role: 'pirate_basket_boarding_cutlass',
    weaponClass: 'cutlass',
    handedness: 'one_hand',
    tier: 'T2',
    recommendedBearer: 'blacksail_deck_corsair',
    roleSummary: 'Broad curved pirate steel boarding cutlass with riveted brass cup-guard, full D-knuckle bow, carved bone-ivory grip, and heavy iron chopping spine.',
  }),
  bld_drow_serpentine_venom_kris: Object.freeze({
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    role: 'underdark_flamberge_venom_kris',
    weaponClass: 'dagger',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'drow_venomblade_infiltrator',
    roleSummary: 'Flamberge wave-bladed dark-obsidian and wrought-silver Underdark assassin kris dagger with curved spider-fang crossguard and glowing violet venom groove.',
  }),
  bld_copperanvil_runic_masterwork_dirk: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'dwarven_runic_masterwork_dirk',
    weaponClass: 'dagger',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'copperanvil_foundry_warden',
    roleSummary: 'Thick diamond-section dwarven forged-steel and bronze bolster masterwork dirk with glowing amber hearth-glyph runes and faceted brass anvil pommel.',
  }),
});

export const CULTURAL_BLADE_SPECS = Object.freeze([
  // 1. Morningstar Gilded Parrying Dagger (kingdom_morningstar, T3, vs=0.010m)
  {
    id: 'bld_morningstar_gilded_parrying_dagger',
    name: '晨星鎏金镂空护手招架匕首',
    nameEn: 'Morningstar Gilded Pierced-Guard Parrying Dagger',
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    race: 'human',
    tier: 'T3',
    weaponClass: 'dagger',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.032,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '晨星王室宫廷决斗者惯用的左手招架匕首，以精炼锻钢铸出菱形深血槽破甲短刃，外配双曲鎏金黄铜镂空扇形护篮与红宝石顶饰，绯红熟革握柄缠以金丝。',
    tags: [
      'weapon',
      'dagger',
      'parrying_dagger',
      'main_gauche',
      'one_handed',
      'morningstar',
      'royal',
      'tier_3',
      'cultural_daggers_and_blades',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.17, y: 0.02, z: -0.04 },
    stowEuler: [0.18, -1.570796, -0.48],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'cultural_blade_parry_riposte',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'dagger',
      handedness: 'one_handed',
      damageDice: '1d4+2',
      damageType: 'piercing',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 360,
      sellPrice: 180,
      weightKg: 0.72,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带镂空鎏金扇形护篮与红革金丝柄的精钢短匕',
      passivePowers: ['镂空黄铜护篮提供偏转敌方刺击的招架优势', '菱形深血槽刃身便于近身反制撬开剑势'],
      inscriptionZh: '金篮护腕，晨芒破锋',
    },
  },

  // 2. Desert Curved Sun Scimitar (neutral_steppe_nomad_khanate, T3, vs=0.012m)
  {
    id: 'bld_desert_curved_sun_scimitar',
    name: '大漠弯月绿釉鎏金弯刀',
    nameEn: 'Desert Turquoise-Glazed Gilded Sun Scimitar',
    faction: 'neutral_steppe_nomad_khanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'desert_steppe',
    race: 'steppe_nomad',
    tier: 'T3',
    weaponClass: 'scimitar',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0.34, 0.94, 0],
    voxelSizeMeters: 0.012,
    gripDiameterMeters: 0.034,
    azimuthDeg: 30,
    elevationDeg: 16,
    lore: '流转于沙海汗庭与驼队护卫之间的深弧弯月弯刀，水纹大马士革钢刃背嵌有鎏金日轮卷草纹饰，松石绿彩釉弯月护手衔连鹰首金柄，劈斩弧度如新月凌风。',
    tags: [
      'weapon',
      'scimitar',
      'shamshir',
      'sword',
      'one_handed',
      'one_handed_sword',
      'steppe',
      'desert',
      'khanate',
      'tier_3',
      'cultural_daggers_and_blades',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.04, z: -0.1 },
    stowEuler: [0.22, -1.570796, -0.35],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'cultural_blade_scimitar_arc',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'scimitar',
      handedness: 'one_handed',
      damageDice: '1d8+2',
      damageType: 'slashing',
      enchantmentBonus: 2,
      buyPrice: 440,
      sellPrice: 220,
      weightKg: 1.25,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '嵌松石釉弯月格与金丝卷草背纹的大弧弯刀',
      passivePowers: ['深弯大马士革刃弧显著放大马背与奔跑拖割创口', '鹰首钩金柄尾稳固掌心防止高速挥砍脱手'],
      inscriptionZh: '新月掠沙，金曜照锋',
    },
  },

  // 3. Silverwoods Twin-Vine Leafblade (concord_emerald_bough, T3, vs=0.011m)
  {
    id: 'bld_silverwoods_twin_vine_leafblade',
    name: '银林双藤碧叶微弧短剑',
    nameEn: 'Silverwoods Twin-Vine Emerald Leafblade Shortsword',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T3',
    weaponClass: 'sword',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.030,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '翠枝协约银林剑舞者佩带的精工银钢叶刃短剑，剑身呈优雅微S型阔叶弧度，双翼护手雕为碧玉嫩叶，苍白银桦木柄缠绕金藤丝带，剑脊流淌生机盎然的翠绿符光。',
    tags: [
      'weapon',
      'leafblade',
      'shortsword',
      'sword',
      'one_handed',
      'one_handed_sword',
      'silverwoods',
      'emerald_bough',
      'elf',
      'tier_3',
      'cultural_daggers_and_blades',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.17, y: 0.03, z: -0.06 },
    stowEuler: [0.16, -1.570796, -0.32],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'cultural_blade_leaf_flurry',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'shortsword',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'slashing',
      enchantmentBonus: 2,
      buyPrice: 480,
      sellPrice: 240,
      weightKg: 0.88,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '双叶护格白桦缠藤且剑脊泛绿辉的微弧叶刃',
      passivePowers: ['微S阔叶银钢刃体兼具灵巧突刺与轻盈割裂效能', '翠玉符文剑脊在林荫昏暗环境中持续散逸柔辉'],
      inscriptionZh: '双藤绕银，碧叶生辉',
    },
  },

  // 4. Blacksail Basket Boarding Cutlass (black_sail_brotherhood, T2, vs=0.011m)
  {
    id: 'bld_blacksail_basket_boarding_cutlass',
    name: '黑帆铆铜杯护跳帮阔弯刀',
    nameEn: 'Blacksail Riveted Brass-Cup Boarding Cutlass',
    faction: 'black_sail_brotherhood',
    polityId: 'kingdom_greyharbor_south',
    region: 'blacksail',
    race: 'pirate',
    tier: 'T2',
    weaponClass: 'cutlass',
    kind: 'sword',
    combat_set: '1h_sword',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0.30, 0.95, 0],
    voxelSizeMeters: 0.011,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '黑帆兄弟会水手横行窄舷甲板的厚背阔弯刀，深铸黄铜杯形护篮以熟铁穹铆加固，全包式D字护指弓护住鲸骨雕纹握把，厚重铁背刃身前阔如斧专克缆绳与盾缘。',
    tags: [
      'weapon',
      'cutlass',
      'boarding_cutlass',
      'sword',
      'one_handed',
      'one_handed_sword',
      'blacksail',
      'pirate',
      'tier_2',
      'cultural_daggers_and_blades',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.02, z: -0.07 },
    stowEuler: [0.24, -1.570796, -0.38],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'cultural_blade_cutlass_chop',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'cutlass',
      handedness: 'one_handed',
      damageDice: '1d8+1',
      damageType: 'slashing',
      enchantmentBonus: 1,
      buyPrice: 235,
      sellPrice: 118,
      weightKg: 1.55,
      requiredGuildPlateRank: 'D',
      appraisalDc: 13,
      maskedNameZh: '带铆钉黄铜杯护与白骨横纹柄的厚背宽弯刀',
      passivePowers: ['厚重铁脊与阔肚弯刃极易劈断船缆与轻木圆盾', '全包式铆铜杯护在近距混战中牢牢守护持刀手指'],
      inscriptionZh: '骨柄铜杯，斩浪登舷',
    },
  },

  // 5. Drow Serpentine Venom Kris (underdark_drow_enclave, T3, vs=0.010m)
  {
    id: 'bld_drow_serpentine_venom_kris',
    name: '幽夜黑曜蛇波淬毒波形匕',
    nameEn: 'Drow Obsidian Serpentine Venom Kris Dagger',
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    race: 'drow',
    tier: 'T3',
    weaponClass: 'dagger',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.030,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '幽暗地域黑暗精灵刺客世代秘传的火焰波刃短匕，黑曜火山甲芯包镶熟银波锋，弯弧蛛牙护手嵌有幽紫复眼辉石，贯穿蛇形刃脊的毒槽持续闪烁紫电魔光。',
    tags: [
      'weapon',
      'dagger',
      'kris',
      'flamberge',
      'one_handed',
      'underdark',
      'drow',
      'venom',
      'tier_3',
      'cultural_daggers_and_blades',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.16, y: 0.01, z: 0.02 },
    stowEuler: [0.14, 1.570796, 0.36],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'cultural_blade_kris_venom_strike',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'dagger',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'piercing',
      enchantmentBonus: 2,
      buyPrice: 465,
      sellPrice: 232,
      weightKg: 0.65,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '双弯蛛牙护格与紫光蛇形波刃的黑曜短匕',
      passivePowers: ['蛇形火焰波刃扩大穿刺创面并滞留淬毒药液', '反弯蛛牙护手可在贴身纠缠时顺势钩锁敌刃'],
      inscriptionZh: '蛇波曜影，紫槽封寒',
    },
  },

  // 6. Copperanvil Runic Masterwork Dirk (commonwealth_copperanvil, T3, vs=0.010m)
  {
    id: 'bld_copperanvil_runic_masterwork_dirk',
    name: '铜砧炉纹铁砧首精工短剑',
    nameEn: 'Copperanvil Hearth-Rune Anvil-Pommel Masterwork Dirk',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T3',
    weaponClass: 'dagger',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.036,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '铜砧联邦铸造大师随身佩带的破甲重型短剑，厚实菱形截面精钢阔刃中央刻有炽亮琥珀炉火符纹，阶梯状青铜厚格与铁木铜箍握把底端收束为一座精雕黄铜微缩铁砧。',
    tags: [
      'weapon',
      'dagger',
      'dirk',
      'one_handed',
      'copperanvil',
      'dwarf',
      'runic',
      'tier_3',
      'cultural_daggers_and_blades',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.17, y: 0.02, z: -0.02 },
    stowEuler: [0.16, 1.570796, 0.28],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'cultural_blade_dirk_pierce',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'dagger',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'piercing',
      enchantmentBonus: 2,
      buyPrice: 430,
      sellPrice: 215,
      weightKg: 1.08,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带微缩黄铜铁砧柄首与琥珀炉符的厚棱短剑',
      passivePowers: ['加厚菱形破甲截面可顺甲缝强力透穿铆链甲', '琥珀炉火符纹保持刃脊微温不惧地窖霜冻'],
      inscriptionZh: '砧首镇柄，炉纹裂铁',
    },
  },
]);

export const CULTURAL_BLADE_IDS = Object.freeze(
  CULTURAL_BLADE_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...BLADE_BUILDERS_A,
  ...BLADE_BUILDERS_B,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedBlade(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing blade builder for "${spec.id}" in ${PACK_ID}`);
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

for (const spec of CULTURAL_BLADE_SPECS) {
  const finalized = getFinalizedBlade(spec);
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
 * Exact geometrically derived armory socket specifications for all 6 cultural blades.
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

function materializeBladeEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = BLADE_FACTION_LINKS[spec.id];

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
    delivery: 'melee_physical',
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
    const finalized = getFinalizedBlade(spec);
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
    const finalized = getFinalizedBlade(spec);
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
          maskedLoreZh: '兼具地域名匠锻造印记与轻灵重心平衡的随身短兵，经公会鉴定即可辨明真名与属性。',
          apparentRarity: spec.tier === 'T3' ? 'rare' : 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '刃脊弧度与护格配重精准无比，隐含独树一帜的邦国锻艺',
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
  CULTURAL_BLADE_SPECS.map((spec) => materializeBladeEntry(spec))
);

export const CULTURAL_BLADE_ENTRIES = ENTRIES;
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
    bladeFactionLinks: BLADE_FACTION_LINKS,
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
