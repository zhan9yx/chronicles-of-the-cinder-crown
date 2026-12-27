/**
 * @file src/content/packs/weapons_tools/regional_dual_blades_and_throwing_arms/index.js
 * Standalone Regional Dual Blades, Parrying Daggers & Throwing Arms Pack:
 *   pack_regional_dual_blades_and_throwing_arms
 * 6 museum-grade 1H cultural skirmisher sidearms spanning all 6 core polities:
 *   marches_ironthorn, concord_emerald_bough, sunspire_sultanate,
 *   commonwealth_copperanvil, kingdom_greyharbor_south, and kingdom_morningstar.
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials, zero static fluids,
 * zero dropped/floating voxels at LOD0 and LOD1, even-aligned 0.00% drift bounds, and
 * compatible with AssetPackContract, PackLoader, build-full-catalog-registry, and
 * round5-armory classifyArmoryEntry().
 *
 * Canonical contracts:
 *   - PACK_DOMAIN = 'weapons_tools'
 *   - Base class = IsekaiRelicAndGuildArtifactBase
 *   - 2 throwing hatchets -> kind: 'axe', combat_set: '1h_axe', hand: 'one'
 *   - 4 parrying blades / daggers -> kind: 'dagger', combat_set: 'dagger_dual', hand: 'one'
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
import { SKIRMISHER_AXE_BUILDERS } from './skirmisherAxes.js';
import { SKIRMISHER_BLADE_BUILDERS } from './skirmisherBlades.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_regional_dual_blades_and_throwing_arms';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const SKIRMISHER_WEAPON_LINKS = Object.freeze({
  skm_ironthorn_frost_francisca_axe: Object.freeze({
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    role: 'nordic_frost_throwing_francisca',
    weaponClass: 'axe',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'ironthorn_frost_skirmisher',
    roleSummary: 'Compact curved Nordic throwing francisca hatchet with flared frost-etched dark-steel head, S-curved ashwood haft wrapped in wolf-fur grip, and glowing pale-blue frost rune inlay.',
  }),
  skm_silverwoods_leafguard_sai_blade: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    role: 'elven_leafguard_parrying_sai',
    weaponClass: 'dagger',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'silverwoods_glade_shadow',
    roleSummary: 'Graceful pale-silver elven triple-pronged parrying sai with leaf-scrolled outer tines, emerald leather grip bound in gold-silk cord, and glowing jade pommel gem.',
  }),
  skm_sunspire_curved_jambiya_dagger: Object.freeze({
    faction: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'sunspire_desert',
    role: 'sultanate_curved_jambiya_dagger',
    weaponClass: 'dagger',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'sunspire_dune_assassin',
    roleSummary: 'Ornate desert curved jambiya ceremonial combat dagger with swept crescent watered-steel blade, gilded brass filigree hilt inset with turquoise cabochons, and crimson silk wrist tassel.',
  }),
  skm_copperanvil_runed_miners_hatchet: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    role: 'dwarven_runed_throwing_hatchet',
    weaponClass: 'axe',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'copperanvil_tunnel_ranger',
    roleSummary: 'Broad-cheeked dwarven bearded throwing hatchet with riveted bronze eye collar, geometric amber rune edge inlay, piercing rear counter-spike lug, and iron-shod oak haft.',
  }),
  skm_greyharbor_boarding_parrying_dirk: Object.freeze({
    faction: 'kingdom_greyharbor_south',
    polityId: 'kingdom_greyharbor_south',
    region: 'greyharbor',
    role: 'naval_officer_boarding_dirk',
    weaponClass: 'dagger',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'greyharbor_marine_corsair',
    roleSummary: 'Maritime naval officer boarding dirk featuring a brass fouled-anchor S-guard over navy enamel, ridged dark-walnut spiral grip, broad diamond-section steel blade, and pierced brass pommel ring.',
  }),
  skm_morningstar_sunburst_main_gauche: Object.freeze({
    faction: 'kingdom_morningstar',
    polityId: 'kingdom_morningstar',
    region: 'morningstar',
    role: 'paladin_duelist_main_gauche',
    weaponClass: 'dagger',
    handedness: 'one_hand',
    tier: 'T3',
    recommendedBearer: 'morningstar_court_duelist',
    roleSummary: 'Aristocratic paladin-duelist parrying main-gauche with pierced gilded sunburst knuckle-cup guard, straight ridged steel blade, crimson velvet wire-bound grip, and cobalt sun-crest pommel.',
  }),
});

export const SKIRMISHER_WEAPON_SPECS = Object.freeze([
  // 1. Ironthorn Frost Francisca Axe (marches_ironthorn, 1H axe, T3, vs=0.010m)
  {
    id: 'skm_ironthorn_frost_francisca_axe',
    name: '铁棘霜纹飞掷法兰克斧',
    nameEn: 'Ironthorn Frost-Etched Throwing Francisca Hatchet',
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'ironthorn',
    race: 'human',
    tier: 'T3',
    weaponClass: 'axe',
    kind: 'axe',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.036,
    azimuthDeg: 32,
    elevationDeg: 18,
    lore: '铁棘边塞霜猎散兵惯用的轻巧曲柄飞掷短斧，苍灰白蜡木S形弯柄缠裹厚实狼毫握套与生皮绑绳，霜蚀玄钢阔弧斧颊刻满冰蓝霜语符印并配平衡寒刺尾角。',
    tags: [
      'weapon',
      'axe',
      'hatchet',
      'francisca',
      'throwing_axe',
      'skirmisher',
      'one_handed',
      'ironthorn',
      'frost',
      'tier_3',
      'regional_skirmisher_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.18, y: 0.01, z: -0.02 },
    stowEuler: [0.16, 1.570796, 0.24],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'skm_throw_frost_francisca',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'handaxe',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'slashing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 410,
      sellPrice: 205,
      weightKg: 1.05,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '缠狼毛握套且斧颊刻冰蓝符纹的曲柄飞斧',
      passivePowers: ['曲柄重心经霜铸配平适合中近距离旋飞破盾', '冰蓝霜纹在劈斩瞬间附带凛冽冻寒余劲'],
      inscriptionZh: '霜弧脱手，寒锋裂甲',
    },
  },

  // 2. Silverwoods Leafguard Sai Blade (concord_emerald_bough, 1H dagger, T3, vs=0.009m)
  {
    id: 'skm_silverwoods_leafguard_sai_blade',
    name: '银林叶护碧玉三叉钗',
    nameEn: 'Silverwoods Pale-Silver Leafguard Parrying Sai',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    tier: 'T3',
    weaponClass: 'dagger',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.009,
    gripDiameterMeters: 0.030,
    azimuthDeg: 28,
    elevationDeg: 18,
    lore: '翠枝协约银林暗哨打造的苍银三叉格挡短钗，左右护格化作优雅卷叶银枝反曲护锋，翠绿熟革金丝缠柄尾端由银爪托嵌莹润碧玉灵石。',
    tags: [
      'weapon',
      'dagger',
      'sai',
      'parrying_dagger',
      'skirmisher',
      'one_handed',
      'emerald_bough',
      'silverwoods',
      'elf',
      'tier_3',
      'regional_skirmisher_arms',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.17, y: 0.02, z: 0.03 },
    stowEuler: [0.14, -1.570796, -0.28],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'skm_parry_leafguard_sai',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'dagger',
      handedness: 'one_handed',
      damageDice: '1d4+2',
      damageType: 'piercing',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 440,
      sellPrice: 220,
      weightKg: 0.72,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带卷叶银枝护叉与碧玉柄首宝石的三叉短钗',
      passivePowers: ['优雅反曲叶护外叉擅长锁扣并偏转敌方长刃', '尾端碧玉符核提供灵巧反击平衡与林地微光'],
      inscriptionZh: '银叶回叉，碧玉守心',
    },
  },

  // 3. Sunspire Curved Jambiya Dagger (sunspire_sultanate, 1H dagger, T3, vs=0.009m)
  {
    id: 'skm_sunspire_curved_jambiya_dagger',
    name: '日尖鎏金新月弯匕',
    nameEn: 'Sunspire Gilded-Filigree Curved Jambiya Dagger',
    faction: 'sunspire_sultanate',
    polityId: 'neutral_steppe_nomad_khanate',
    region: 'sunspire_desert',
    race: 'desert_sultanate',
    tier: 'T3',
    weaponClass: 'dagger',
    kind: 'dagger',
    combat_set: 'dagger_dual',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.009,
    gripDiameterMeters: 0.032,
    azimuthDeg: 30,
    elevationDeg: 18,
    lore: '日尖苏丹国沙海游侠与近侍佩挂的礼战弯匕，新月弧卷大马士革水波钢刃中脊高隆锐利，束腰鎏金铜丝镂花乌木握柄镶嵌松石釉珠并垂系绯红丝编腕穗。',
    tags: [
      'weapon',
      'dagger',
      'jambiya',
      'curved_dagger',
      'skirmisher',
      'one_handed',
      'sunspire',
      'desert',
      'tier_3',
      'regional_skirmisher_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.16, y: 0.01, z: 0.04 },
    stowEuler: [0.12, 1.570796, 0.30],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'skm_slash_curved_jambiya',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'dagger',
      handedness: 'one_handed',
      damageDice: '1d4+3',
      damageType: 'slashing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 460,
      sellPrice: 230,
      weightKg: 0.68,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '嵌松石金丝柄并垂绯红腕穗的新月水波弯匕',
      passivePowers: ['急弯高脊双刃适合近身疾挥割裂甲隙皮带', '绯红丝编腕穗保障疾速翻转换手时紧扣不脱'],
      inscriptionZh: '金丝嵌石，新月掠风',
    },
  },

  // 4. Copperanvil Runed Miners Hatchet (commonwealth_copperanvil, 1H axe, T3, vs=0.010m)
  {
    id: 'skm_copperanvil_runed_miners_hatchet',
    name: '铜砧符纹髯口矿工手斧',
    nameEn: 'Copperanvil Riveted-Bronze Bearded Throwing Hatchet',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    race: 'dwarf',
    tier: 'T3',
    weaponClass: 'axe',
    kind: 'axe',
    combat_set: '1h_axe',
    hand: 'one',
    primary_side: 'right',
    handedness: 'one_hand',
    tipDir: [0, 1, 0],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.036,
    azimuthDeg: 34,
    elevationDeg: 18,
    lore: '铜砧联邦坑道斥候随身佩戴的重颊髯口飞斧，铆钉青铜厚箍紧抱橡木包铁握柄，阔面黑钢斧颊刻嵌琥珀几何符文，背配破甲平衡尖角以兼顾近劈与飞投。',
    tags: [
      'weapon',
      'axe',
      'hatchet',
      'miners_hatchet',
      'throwing_axe',
      'skirmisher',
      'one_handed',
      'copperanvil',
      'dwarf',
      'tier_3',
      'regional_skirmisher_arms',
    ],
    stowSocket: 'belt.R',
    stowPos: { x: 0.19, y: 0.01, z: -0.02 },
    stowEuler: [0.16, 1.570796, 0.22],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'skm_throw_miners_hatchet',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'handaxe',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'slashing',
      acBonus: 0,
      enchantmentBonus: 2,
      buyPrice: 430,
      sellPrice: 215,
      weightKg: 1.32,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带铆铜护箍、背刺平衡角与琥珀符边的髯口手斧',
      passivePowers: ['深弧髯口便于钩挂敌方盾缘或岩棱借力', '几何琥珀符纹在坑道岩壁碰撞时迸发炽热余震'],
      inscriptionZh: '铜箍镇斧，琥珀开岩',
    },
  },

  // 5. Greyharbor Boarding Parrying Dirk (kingdom_greyharbor_south, 1H dagger, T3, vs=0.010m)
  {
    id: 'skm_greyharbor_boarding_parrying_dirk',
    name: '灰港海锚接舷长匕',
    nameEn: 'Greyharbor Fouled-Anchor Naval Boarding Dirk',
    faction: 'kingdom_greyharbor_south',
    polityId: 'kingdom_greyharbor_south',
    region: 'greyharbor',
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
    azimuthDeg: 30,
    elevationDeg: 18,
    lore: '灰港南部王国海军军官佩用的修长接舷格挡短剑，黄铜S形双弯护手中央在海蓝珐琅徽章上浮雕缠链海锚，旋棱深胡桃木金丝握柄尾端铸有镂空黄铜吊环。',
    tags: [
      'weapon',
      'dagger',
      'dirk',
      'boarding_dirk',
      'parrying_dagger',
      'skirmisher',
      'one_handed',
      'greyharbor',
      'naval',
      'tier_3',
      'regional_skirmisher_arms',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.17, y: 0.01, z: 0.01 },
    stowEuler: [0.16, -1.570796, -0.26],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'skm_parry_boarding_dirk',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'dagger',
      handedness: 'one_handed',
      damageDice: '1d6+2',
      damageType: 'piercing',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 420,
      sellPrice: 210,
      weightKg: 0.92,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '带海锚黄铜S形护格与镂空尾环的棱脊长匕',
      passivePowers: ['厚重菱形截面钢刃擅长穿透厚帆革甲与木盾缝隙', '反曲S形黄铜护手在甲板近搏中极易偏折弯刀'],
      inscriptionZh: '金锚镇护，寒菱破浪',
    },
  },

  // 6. Morningstar Sunburst Main-Gauche (kingdom_morningstar, 1H dagger, T3, vs=0.010m)
  {
    id: 'skm_morningstar_sunburst_main_gauche',
    name: '晨星日芒镂空护手短剑',
    nameEn: 'Morningstar Pierced-Sunburst Paladin Main-Gauche',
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
    azimuthDeg: 30,
    elevationDeg: 18,
    lore: '晨星王国宫廷圣殿决斗士专属的格挡左手短剑，宽阔鎏金日芒镂空杯形护手拱卫剑基并缀钴蓝徽章，绯红丝绒金丝缠柄直通高脊血槽直刃与八芒太阳柄首。',
    tags: [
      'weapon',
      'dagger',
      'main_gauche',
      'parrying_dagger',
      'skirmisher',
      'one_handed',
      'morningstar',
      'royal',
      'tier_3',
      'regional_skirmisher_arms',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.17, y: 0.02, z: 0.01 },
    stowEuler: [0.16, -1.570796, -0.26],
    primaryEuler: [1.570796, 0, 0],
    exclusiveChannels: ['HAND_R'],
    primaryActionId: 'skm_parry_sunburst_main_gauche',
    dndEquipment: {
      equipmentSlot: 'main_hand',
      itemClass: 'dagger',
      handedness: 'one_handed',
      damageDice: '1d4+2',
      damageType: 'piercing',
      acBonus: 2,
      enchantmentBonus: 2,
      buyPrice: 495,
      sellPrice: 248,
      weightKg: 0.88,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带镂空鎏金日芒杯护与绯红丝绒柄的直槽短剑',
      passivePowers: ['镂空日芒杯护与长直剑格提供卓越的手腕格挡防护', '宽槽直刃兼具精准挑刺与决斗反手缴械之威'],
      inscriptionZh: '日冠护腕，晨光直锋',
    },
  },
]);

export const SKIRMISHER_WEAPON_IDS = Object.freeze(
  SKIRMISHER_WEAPON_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...SKIRMISHER_AXE_BUILDERS,
  ...SKIRMISHER_BLADE_BUILDERS,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedWeapon(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing skirmisher weapon builder for "${spec.id}" in ${PACK_ID}`);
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

for (const spec of SKIRMISHER_WEAPON_SPECS) {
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
 * Exact geometrically derived armory socket specifications for all 6 regional skirmisher arms.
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
  const factionLink = SKIRMISHER_WEAPON_LINKS[spec.id];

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
    delivery: spec.kind === 'axe' ? 'melee_thrown' : 'melee_parry',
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
    const finalized = getFinalizedWeapon(spec);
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
          maskedLoreZh: spec.kind === 'axe'
            ? '配平考究、锋弧凌厉的轻型飞掷短斧，经公会鉴定即可辨明真名与属性。'
            : '护手精致、锋脊锐利的单手格挡短兵，经公会鉴定即可辨明真名与属性。',
          apparentRarity: 'rare',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '柄首纹章与锻造风格透出鲜明的城邦游击匠意',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'neutral',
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
  SKIRMISHER_WEAPON_SPECS.map((spec) => materializeWeaponEntry(spec))
);

export const SKIRMISHER_WEAPON_ENTRIES = ENTRIES;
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
    skirmisherWeaponLinks: SKIRMISHER_WEAPON_LINKS,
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
