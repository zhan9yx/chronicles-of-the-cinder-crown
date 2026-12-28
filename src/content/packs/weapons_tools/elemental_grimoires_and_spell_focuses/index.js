/**
 * @file src/content/packs/weapons_tools/elemental_grimoires_and_spell_focuses/index.js
 * Standalone Elemental Spell-School Grimoires & Arcane Off-Hand Focuses Pack:
 *   pack_elemental_grimoires_and_spell_focuses
 * 6 museum-grade equippable spellbooks and elemental conduits spanning:
 *   cinder_abyss_cult (fire), marches_ironthorn (frost),
 *   commonwealth_copperanvil (lightning), concord_emerald_bough (nature),
 *   underdark_drow_enclave (shadow), and silver_spire_academy (arcane).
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
import { GRIMOIRE_BUILDERS_A } from './grimoiresA.js';
import { GRIMOIRE_BUILDERS_B } from './grimoiresB.js';

export { NINE_CANONICAL_POLITY_IDS };

export const PACK_ID = 'pack_elemental_grimoires_and_spell_focuses';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const ELEMENTAL_GRIMOIRE_LINKS = Object.freeze({
  grm_cinder_pyromancy_ember_codex: Object.freeze({
    faction: 'cinder_abyss_cult',
    polityId: 'marches_ironthorn',
    region: 'cinder_abyss',
    spellSchool: 'fire',
    role: 'pyromancy_war_codex',
    weaponClass: 'grimoire',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'cinder_cult_pyromancer',
    roleSummary: 'Iron-bound charred-leather heavy grimoire with brass corner clasps, arched flame-crest spine, scorched parchment pages blazing with an amber-orange flame sigil, and a grounded crimson silk bookmark tassel.',
  }),
  grm_frostpeak_cryomancy_rime_tome: Object.freeze({
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'frostpeak',
    spellSchool: 'frost',
    role: 'cryomancy_rime_tome',
    weaponClass: 'grimoire',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'frostpeak_rime_weaver',
    roleSummary: 'Cathedral-arched frost-blue glazed-slate and silver-clasped open spellbook encrusted with crystalline icicle rim facets, opening onto pale vellum pages glowing with a sharp glacial-blue snowflake rune.',
  }),
  grm_copperanvil_stormcall_coil_folio: Object.freeze({
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    spellSchool: 'lightning',
    role: 'stormcall_artificer_conduit',
    weaponClass: 'focus',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'copperanvil_storm_artificer',
    roleSummary: 'Riveted copper-and-slate dwarven artificer spell-plate housing twin coiled bronze capacitor rods with porcelain insulators and a blazing pale-gold electric arc glyph across its central engraved plate.',
  }),
  grm_silverwoods_verdant_bloom_codex: Object.freeze({
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    spellSchool: 'nature',
    role: 'verdant_druid_codex',
    weaponClass: 'grimoire',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'silverwoods_archdruid',
    roleSummary: 'Carved living-elm bark-bound druid grimoire with braided leaf spine, sprouting antler-twig crown arches, botanical vellum pages illuminated by a glowing emerald-jade world-tree rune, and an ivy bookmark vine.',
  }),
  grm_drow_umbral_eclipse_grimoire: Object.freeze({
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    spellSchool: 'shadow',
    role: 'umbral_eclipse_codex',
    weaponClass: 'grimoire',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'drow_eclipse_arcanist',
    roleSummary: 'Pointed gothic-lancet obsidian-leather and silver-spider filigree arcane codex with talon wing finials opening onto indigo-stained pages blazing with a violet-magenta crescent eclipse sigil.',
  }),
  grm_silver_spire_astral_starchart_folio: Object.freeze({
    faction: 'silver_spire_academy',
    polityId: 'neutral_astral_monastic_order',
    region: 'silver_spire',
    spellSchool: 'arcane',
    role: 'astral_starchart_atlas',
    weaponClass: 'focus',
    handedness: 'off_hand',
    tier: 'T3',
    recommendedBearer: 'silver_spire_archmage',
    roleSummary: 'Panoramic cobalt-velvet and gilded-brass academy archmage folio inlaid with an engraved brass meridian ring surrounding a radiant cerulean constellation diagram and crowned with a compass star finial.',
  }),
});

export const ELEMENTAL_GRIMOIRE_SPECS = Object.freeze([
  // 1. Cinder Pyromancy Ember Codex (cinder_abyss_cult, fire, T3, vs=0.010m)
  {
    id: 'grm_cinder_pyromancy_ember_codex',
    name: '烬渊焚世铁装炎典',
    nameEn: 'Cinder Abyss Iron-Bound Pyromancy Ember Codex',
    faction: 'cinder_abyss_cult',
    polityId: 'marches_ironthorn',
    region: 'cinder_abyss',
    race: 'cultist',
    spellSchool: 'fire',
    tier: 'T3',
    weaponClass: 'grimoire',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.036,
    azimuthDeg: 28,
    elevationDeg: 14,
    lore: '烬渊教团高阶司焰者执掌的熟铁包角焦革重典，厚重黄铜护角与赤金火纹背脊镇锁焦边羊皮书页，书页跃动炽烈琥珀橙焰符纹，书脊垂落绯红丝绸书签穗尾。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'grimoire',
      'spellbook',
      'fire',
      'pyromancy',
      'cinder_abyss_cult',
      'tier_3',
      'elemental_grimoires_and_spell_focuses',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.19, y: -0.02, z: -0.02 },
    stowEuler: [0.06, -1.570796, 0.08],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'grimoire_invoke_pyromancy',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+2',
      damageType: 'fire',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 460,
      sellPrice: 230,
      weightKg: 1.95,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '黄铜包角且燃有琥珀焰纹的焦革厚重法典',
      passivePowers: ['增幅火焰系法术爆发伤害与点燃范围', '书页余烬铭文在严寒地带持续驱散霜寒'],
      inscriptionZh: '铁脊锁烬，炎纹燎天',
    },
  },

  // 2. Frostpeak Cryomancy Rime Tome (marches_ironthorn, frost, T3, vs=0.010m)
  {
    id: 'grm_frostpeak_cryomancy_rime_tome',
    name: '霜峰琉璃釉石冰典',
    nameEn: 'Frostpeak Glazed-Slate Cryomancy Rime Tome',
    faction: 'marches_ironthorn',
    polityId: 'marches_ironthorn',
    region: 'frostpeak',
    race: 'frost_mage',
    spellSchool: 'frost',
    tier: 'T3',
    weaponClass: 'grimoire',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.036,
    azimuthDeg: 28,
    elevationDeg: 14,
    lore: '铁棘边疆霜峰塔楼铸造的尖拱冰釉板岩典籍，精银包边与护扣紧锁苍白羊皮纸页，外缘嵌挂晶莹冰棱切面，扉页绽放锐利凛冽的冰川幽蓝六角雪花法阵。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'grimoire',
      'spellbook',
      'frost',
      'cryomancy',
      'marches_ironthorn',
      'tier_3',
      'elemental_grimoires_and_spell_focuses',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.19, y: -0.02, z: -0.02 },
    stowEuler: [0.06, -1.570796, 0.08],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'grimoire_invoke_cryomancy',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+2',
      damageType: 'cold',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 470,
      sellPrice: 235,
      weightKg: 2.05,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '嵌有透明冰棱与银扣雪花符纹的蓝釉书册',
      passivePowers: ['强化冰霜系法术冻结几率与护盾厚度', '展开书页可凝结霜雾减缓近身突袭'],
      inscriptionZh: '霜晶铸脊，雪纹封疆',
    },
  },

  // 3. Copperanvil Stormcall Coil Folio (commonwealth_copperanvil, lightning, T3, vs=0.010m)
  {
    id: 'grm_copperanvil_stormcall_coil_folio',
    name: '铜砧雷唤双圈青铜法板',
    nameEn: 'Copperanvil Riveted Stormcall Coil Folio',
    faction: 'commonwealth_copperanvil',
    polityId: 'commonwealth_copperanvil',
    region: 'copperanvil',
    spellSchool: 'lightning',
    race: 'dwarf',
    tier: 'T3',
    weaponClass: 'focus',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.038,
    azimuthDeg: 30,
    elevationDeg: 14,
    lore: '铜砧联邦雷工匠师锻造的铆接红铜与深灰板岩双叶法板，左右翼各竖一具缠绕青铜线圈与钴蓝瓷绝缘环的储能电容柱，中央刻板跃动刺目苍金雷弧法纹。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'grimoire',
      'spellbook',
      'lightning',
      'stormcall',
      'commonwealth_copperanvil',
      'dwarf',
      'tier_3',
      'elemental_grimoires_and_spell_focuses',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.20, y: -0.02, z: -0.02 },
    stowEuler: [0.04, -1.570796, 0.06],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'grimoire_invoke_stormcall',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+2',
      damageType: 'lightning',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 490,
      sellPrice: 245,
      weightKg: 2.35,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '带双青铜线圈电容柱与苍金雷纹的矮人板册',
      passivePowers: ['导流雷霆系法术并提高连锁电弧跃迁距离', '双侧瓷环电容可蓄积静电荷提升施法迅捷'],
      inscriptionZh: '双铜纳雷，板刻惊电',
    },
  },

  // 4. Silverwoods Verdant Bloom Codex (concord_emerald_bough, nature, T3, vs=0.010m)
  {
    id: 'grm_silverwoods_verdant_bloom_codex',
    name: '银林活榆翠枝世界树典',
    nameEn: 'Silverwoods Living-Elm Verdant Bloom Codex',
    faction: 'concord_emerald_bough',
    polityId: 'concord_emerald_bough',
    region: 'silverwoods',
    race: 'elf',
    spellSchool: 'nature',
    tier: 'T3',
    weaponClass: 'grimoire',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.034,
    azimuthDeg: 28,
    elevationDeg: 14,
    lore: '翠枝协约古林大德鲁伊悉心培育的活榆树皮法典，编织翠叶藤蔓构成浑然书脊，顶梢萌生分叉树枝冠拱，压花植鞣羊皮书页流淌翡翠碧玉世界树光纹与垂落常青藤签。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'grimoire',
      'spellbook',
      'nature',
      'druid',
      'concord_emerald_bough',
      'silverwoods',
      'tier_3',
      'elemental_grimoires_and_spell_focuses',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.0, z: -0.02 },
    stowEuler: [0.06, -1.570796, -0.06],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'grimoire_invoke_nature',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+1',
      damageType: 'radiant',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 465,
      sellPrice: 233,
      weightKg: 1.45,
      requiredGuildPlateRank: 'C',
      appraisalDc: 15,
      maskedNameZh: '榆皮编叶书脊且绘有翡翠大树光纹的林间典籍',
      passivePowers: ['增幅自然疗愈与荆棘缠绕类德鲁伊法术', '常青藤书签在灵脉充沛处自主吐露碧玉微光'],
      inscriptionZh: '活榆盘叶，翠树通灵',
    },
  },

  // 5. Drow Umbral Eclipse Grimoire (underdark_drow_enclave, shadow, T3, vs=0.010m)
  {
    id: 'grm_drow_umbral_eclipse_grimoire',
    name: '幽夜黑曜银蛛日蚀魔典',
    nameEn: 'Drow Obsidian Spider-Filigree Umbral Eclipse Grimoire',
    faction: 'underdark_drow_enclave',
    polityId: 'neutral_astral_monastic_order',
    region: 'underdark',
    race: 'drow',
    spellSchool: 'shadow',
    tier: 'T3',
    weaponClass: 'grimoire',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.032,
    azimuthDeg: 28,
    elevationDeg: 14,
    lore: '幽暗地域黑暗精灵密仪奥术师私藏的尖翼黑曜鳞革魔典，双肩昂扬精银利爪羽尖与蛛螯侧扣，靛紫浸染书页中央灼亮幽紫洋红日蚀新月印记，背封镶嵌八足银蛛浮雕。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'grimoire',
      'spellbook',
      'shadow',
      'umbral',
      'underdark_drow_enclave',
      'drow',
      'tier_3',
      'elemental_grimoires_and_spell_focuses',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.18, y: 0.0, z: -0.02 },
    stowEuler: [0.06, -1.570796, -0.08],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'grimoire_invoke_shadow',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+2',
      damageType: 'necrotic',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 495,
      sellPrice: 248,
      weightKg: 1.65,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '尖角银爪且靛页灼亮紫蚀新月的黑曜石魔典',
      passivePowers: ['增幅暗影系法术穿透并弱化目标光觉抵抗', '背面银蛛秘纹可在施法反噬时导走暗域余波'],
      inscriptionZh: '曜翼含蚀，银蛛藏渊',
    },
  },

  // 6. Silver Spire Astral Starchart Folio (silver_spire_academy, arcane, T3, vs=0.010m)
  {
    id: 'grm_silver_spire_astral_starchart_folio',
    name: '银尖塔钴绒金环星图法册',
    nameEn: 'Silver Spire Cobalt-Velvet Astral Starchart Folio',
    faction: 'silver_spire_academy',
    polityId: 'neutral_astral_monastic_order',
    region: 'silver_spire',
    race: 'scholar',
    spellSchool: 'arcane',
    tier: 'T3',
    weaponClass: 'focus',
    kind: 'focus',
    combat_set: 'sword_shield',
    hand: 'offhand',
    primary_side: 'left',
    handedness: 'off_hand',
    tipDir: [0, 0, 1],
    voxelSizeMeters: 0.010,
    gripDiameterMeters: 0.034,
    azimuthDeg: 28,
    elevationDeg: 14,
    lore: '银尖塔学院大魔导师编纂的宽幅钴蓝天鹅绒星图大典，书脊冠以鎏金罗盘星芒饰顶，展开书页中央嵌有镌刻刻度线的黄铜子午大环，环内璀璨澄蓝星座光网交织成阵。',
    tags: [
      'weapon',
      'off_hand',
      'off_hand_focus',
      'off_hand_shield',
      'arcane_focus',
      'grimoire',
      'spellbook',
      'arcane',
      'astral',
      'silver_spire_academy',
      'silver_spire',
      'tier_3',
      'elemental_grimoires_and_spell_focuses',
    ],
    stowSocket: 'belt.L',
    stowPos: { x: -0.20, y: 0.0, z: -0.02 },
    stowEuler: [0.06, -1.570796, -0.06],
    primaryEuler: [0, 0, 0],
    exclusiveChannels: ['HAND_L'],
    primaryActionId: 'grimoire_invoke_arcane',
    dndEquipment: {
      equipmentSlot: 'off_hand',
      itemClass: 'arcane_focus',
      handedness: 'off_hand',
      damageDice: '1d6+2',
      damageType: 'force',
      acBonus: 1,
      enchantmentBonus: 2,
      buyPrice: 510,
      sellPrice: 255,
      weightKg: 1.75,
      requiredGuildPlateRank: 'C',
      appraisalDc: 16,
      maskedNameZh: '钴蓝丝绒面嵌黄铜星环与澄蓝星座的宽幅法册',
      passivePowers: ['精准校正奥术弹道与星界传送门方位坐标', '鎏金子午环在暗夜遗迹恒定映射北天星位'],
      inscriptionZh: '金环衡星，澄辉定轨',
    },
  },
]);

export const ELEMENTAL_GRIMOIRE_IDS = Object.freeze(
  ELEMENTAL_GRIMOIRE_SPECS.map((s) => s.id)
);

const BUILDERS_BY_ID = Object.freeze({
  ...GRIMOIRE_BUILDERS_A,
  ...GRIMOIRE_BUILDERS_B,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedGrimoire(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing grimoire builder for "${spec.id}" in ${PACK_ID}`);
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
    spellSchool: spec.spellSchool,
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

for (const spec of ELEMENTAL_GRIMOIRE_SPECS) {
  const finalized = getFinalizedGrimoire(spec);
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
 * Exact geometrically derived armory socket specifications for all 6 elemental grimoires & focuses.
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

function materializeGrimoireEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = ELEMENTAL_GRIMOIRE_LINKS[spec.id];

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
    spellSchool: spec.spellSchool,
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
    spellSchool: spec.spellSchool,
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
    const finalized = getFinalizedGrimoire(spec);
    const handle = buildWeaponHandle(spec.id, finalized, spec, ctx);
    handle.weaponMeta = weaponMeta;
    handle.object3D.userData = {
      ...handle.object3D.userData,
      faction: spec.faction,
      region: spec.region,
      spellSchool: spec.spellSchool,
      weaponMeta,
      factionLink,
      armorySocketSpec: finalized.armorySocketSpec,
    };
    return handle;
  };

  const buildAtomicBuffers = (ctx = {}) => {
    const finalized = getFinalizedGrimoire(spec);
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
    spellSchool: spec.spellSchool,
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
          maskedLoreZh: '镌刻学派元素秘纹的副手魔典与法器，经公会鉴定即可辨明真名与奥术增幅。',
          apparentRarity: 'rare',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '扉页符纹流转稳定元素光华，装帧工艺暗合秘仪流派传承',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: spec.region === 'underdark' || spec.region === 'cinder_abyss' ? 'cursed' : 'neutral',
          trueRarity: 'very_rare',
          trueStats: {
            polityId: spec.polityId,
            faction: spec.faction,
            region: spec.region,
            race: spec.race,
            spellSchool: spec.spellSchool,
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
      inst.spellSchool = spec.spellSchool;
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
  ELEMENTAL_GRIMOIRE_SPECS.map((spec) => materializeGrimoireEntry(spec))
);

export const ELEMENTAL_GRIMOIRE_ENTRIES = ENTRIES;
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
    elementalGrimoireLinks: ELEMENTAL_GRIMOIRE_LINKS,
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
