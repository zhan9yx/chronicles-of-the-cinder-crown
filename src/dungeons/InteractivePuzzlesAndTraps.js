/**
 * src/dungeons/InteractivePuzzlesAndTraps.js
 * Chronicles of the Cinder Crown (《烬冠之门》)
 * Wave-3 Subagent 06 & Deepwell Multi-Stratum Labyrinth Expansion (SA01)
 * — Exotic-Race Playable Companions (Expanding Party Roster to 8),
 *   18 Open-World Interactive 3D Dungeon Puzzles/Walls/Traps/Winches,
 *   & V11 Procedural Labyrinth 3D Gauntlet Traps, Light-Refraction Prisms & Anti-Crystal Gates.
 *
 * Coordinate & Visual Contract:
 *   - Right-handed Three.js 3D space: +Y is UP, +X is East, +Z is South.
 *   - Cached BufferGeometry 3D micro-voxel meshes via buildGreedyVoxelGeometry.
 *   - Strictly ZERO Unicode emojis anywhere; vector SVG icon keys only.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildGreedyVoxelGeometry,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../engine/VoxelMesherAndShaders.js';
import { GLOBAL_CONTENT_REGISTRY } from '../registry/PolymorphicBaseClasses.js';
import {
  ICON_KEYS,
  DiceRoller,
  rollSkillCheck,
  getSavingThrowBonus,
  formatSigned,
} from '../rules/DnD5eCombatAndSpells.js';
import {
  EXPANDED_PLAYABLE_RACES,
  RACIAL_INNATE_ACTIONS,
  applyRacial3DVoxelMorph,
} from '../rules/expansions/PlayableRacesAndMorphs.js';
import { buildExpandedClassCharacter } from '../rules/expansions/ClassesSubclassesAndFeats.js';
import {
  RECRUITABLE_COMPANIONS,
  formatBG3CheckOption,
} from '../narrative/EmergentQuestsAndLore.js';
import { resolveTerm } from '../i18n/index.js';

export const MECHANISM_VOXEL_SIZE = 0.085;

export const MECHANISM_TYPES = Object.freeze({
  CONSTELLATION_DIAL: 'constellation_dial_pillar',
  CRACKED_SECRET_WALL: 'cracked_secret_wall',
  GARGOYLE_PRESSURE_TRAP: 'gargoyle_pressure_trap',
  WINCH_DRAWBRIDGE_FLOODGATE: 'winch_drawbridge_floodgate',
  // Deepwell Procedural Labyrinth Gauntlet Traps, Prisms & Ambush Gates
  PENDULUM_GUILLOTINE_AXE: 'pendulum_guillotine_axe',
  SPIKE_FLIP_SLAB: 'periodic_spike_flip_slab',
  DRAGON_MAW_FLAME_RELIEF: 'dragon_maw_flame_relief',
  PRESSURE_POISON_DART_WALL: 'pressure_poison_dart_wall',
  ARCANE_LASER_BARRIER: 'arcane_laser_barrier',
  LIGHT_REFRACTION_PRISM_PILLAR: 'light_refraction_prism_pillar',
  ANTI_CRYSTAL_OBELISK: 'anti_crystal_obelisk',
  PORTCULLIS_SLAM_GATE: 'portcullis_slam_gate',
  // V17 Ten Signature Interactive Physical Puzzles & Tactical Traps
  ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY: 'astral_refraction_bronze_mirror_array',
  COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS: 'counterweight_dual_plate_portcullis',
  FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE: 'four_element_rune_brazier_sequence',
  DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE: 'dwarven_gear_hydraulic_lift_bridge',
  PENDULUM_GUILLOTINE_BLADE_CORRIDOR: 'pendulum_guillotine_axe',
  POISON_DART_RELIEF_TRAP_WALL: 'pressure_poison_dart_wall',
  COLLAPSING_FALSE_BRICK_PITFALL: 'collapsing_false_brick_pitfall',
  NECROTIC_SOUL_SIPHON_TOTEM_PILLAR: 'necrotic_soul_siphon_totem_pillar',
  MAGMA_GEYSER_PRESSURE_VALVE: 'magma_geyser_pressure_valve',
  BREAKABLE_CRACKED_SECRET_VAULT_WALL: 'cracked_secret_wall',
  // V18 Wave-2 (R2-07): Eight Delicious-in-Dungeon Ecological Puzzles, Monster-Habit Mechanisms & Subterranean House Devices
  MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE: 'mimic_chest_acoustic_discerning_puzzle',
  LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER: 'living_armor_wormwood_smoke_brazier',
  WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR: 'walking_mushroom_spore_bridge_cultivator',
  SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK: 'sunken_canal_sluice_waterwheel_lock',
  MANDRAKE_HONEY_TEA_HARVEST_BED: 'mandrake_honey_tea_harvest_bed',
  DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL: 'dungeon_cleaner_keystone_dovetail_wall',
  SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION: 'subterranean_cottage_hearth_stewpot_station',
  OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL: 'otherworlder_hexagram_astrolabe_dial',
});

export const LABYRINTH_TRAP_TYPES = Object.freeze({
  PENDULUM_GUILLOTINE_AXE: MECHANISM_TYPES.PENDULUM_GUILLOTINE_AXE,
  SPIKE_FLIP_SLAB: MECHANISM_TYPES.SPIKE_FLIP_SLAB,
  DRAGON_MAW_FLAME_RELIEF: MECHANISM_TYPES.DRAGON_MAW_FLAME_RELIEF,
  PRESSURE_POISON_DART_WALL: MECHANISM_TYPES.PRESSURE_POISON_DART_WALL,
  ARCANE_LASER_BARRIER: MECHANISM_TYPES.ARCANE_LASER_BARRIER,
  LIGHT_REFRACTION_PRISM_PILLAR: MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR,
  ANTI_CRYSTAL_OBELISK: MECHANISM_TYPES.ANTI_CRYSTAL_OBELISK,
  PORTCULLIS_SLAM_GATE: MECHANISM_TYPES.PORTCULLIS_SLAM_GATE,
  ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY: MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY,
  COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS: MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS,
  FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE: MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE,
  DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE: MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE,
  COLLAPSING_FALSE_BRICK_PITFALL: MECHANISM_TYPES.COLLAPSING_FALSE_BRICK_PITFALL,
  NECROTIC_SOUL_SIPHON_TOTEM_PILLAR: MECHANISM_TYPES.NECROTIC_SOUL_SIPHON_TOTEM_PILLAR,
  MAGMA_GEYSER_PRESSURE_VALVE: MECHANISM_TYPES.MAGMA_GEYSER_PRESSURE_VALVE,
  MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE: MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE,
  LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER: MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER,
  WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR: MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR,
  SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK: MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK,
  MANDRAKE_HONEY_TEA_HARVEST_BED: MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED,
  DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL: MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL,
  SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION: MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION,
  OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL: MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL,
});

export const ELEMENTAL_BRAZIER_ELEMENTS = Object.freeze([
  Object.freeze({ id: 'wind', index: 0, nameZh: '苍风符文', flameHex: 0x6ee7b7, basinHex: 0x5c7a72 }),
  Object.freeze({ id: 'fire', index: 1, nameZh: '赤焰符文', flameHex: 0xf59e0b, basinHex: 0x8c533e }),
  Object.freeze({ id: 'water', index: 2, nameZh: '寒潮符文', flameHex: 0x67e8f9, basinHex: 0x567182 }),
  Object.freeze({ id: 'earth', index: 3, nameZh: '厚土符文', flameHex: 0xfcd34d, basinHex: 0x786852 }),
]);

export const NEUTRAL_CLOCKWORK_SURVEY_TOOLS = Object.freeze({
  clockwork_gear_jammer: Object.freeze({
    id: 'clockwork_gear_jammer',
    nameZh: '发条棘轮止动铜楔',
    factionOrigin: '铜砧矮人工匠行会',
    applicableRoles: Object.freeze(['trap', 'puzzle', 'bridge', 'portcullis', 'valve']),
    descZh: '高强度精锻黄铜发条卡楔，插入任何齿轮吊闸、摆锤断头刃、虚砖暗坑或熔岩喷阀即可 100% 安全锁死传动轴。',
  }),
  aether_refraction_compass: Object.freeze({
    id: 'aether_refraction_compass',
    nameZh: '星轨以太折光罗盘',
    factionOrigin: '云顶观星隐修院',
    applicableRoles: Object.freeze(['puzzle', 'trap', 'totem', 'brazier', 'mirror']),
    descZh: '内置星辰棱镜与灵脉谐振针的发条勘探仪，可自动校对折光铜镜阵、四元素火盆序位并静默死灵摄魂图腾。',
  }),
  dwarven_sonic_resonator_charge: Object.freeze({
    id: 'dwarven_sonic_resonator_charge',
    nameZh: '矮人发条共鸣破壁雷',
    factionOrigin: '中立发条勘探队',
    applicableRoles: Object.freeze(['wall', 'totem', 'valve', 'puzzle', 'trap']),
    descZh: '定向低频机械共鸣爆破筒，可无伤震碎裂纹隐藏宝库墙、死灵摄魂图腾基座或锈死水压阀。',
  }),
});

export const DUNGEON_MESHI_ECOLOGICAL_TOOLS = Object.freeze({
  chilchuck_iron_piton: Object.freeze({
    id: 'chilchuck_iron_piton',
    nameZh: '锁匠精钢卡缝铁钎',
    factionOrigin: '半身人锁匠公会',
    applicableArchetypes: Object.freeze(['mimic_chest_acoustic_discerning_puzzle']),
    descZh: '带倒刺楔槽的硬化精钢扁钎，可在不惊醒寄居蟹宝箱怪主螯的前提下死死卡住箱盖缝隙，安全挑断足筋收获肥美蟹腿肉。',
  }),
  true_eye_tuning_fork: Object.freeze({
    id: 'true_eye_tuning_fork',
    nameZh: '真眼共鸣辨伪音叉',
    factionOrigin: '云顶声学勘探团',
    applicableArchetypes: Object.freeze(['mimic_chest_acoustic_discerning_puzzle', 'dungeon_cleaner_keystone_dovetail_wall']),
    descZh: '轻击箱体即可凭空腔泛音与甲壳摩擦浊音瞬间辨出拟态宝箱怪真伪，并令其听觉神经短暂麻痹。',
  }),
  wormwood_incense_bundle: Object.freeze({
    id: 'wormwood_incense_bundle',
    nameZh: '陈年苦艾草药熏香束',
    factionOrigin: '迷泽草泽药师聚落',
    applicableArchetypes: Object.freeze(['living_armor_wormwood_smoke_brazier']),
    descZh: '揉合干苦艾与薄荷脑的草药烟束，熏入活动铠甲缝隙即可令群生软体虫受激松脱卸甲，免血战保全老兵遗物。',
  }),
  glowing_spore_bran_pouch: Object.freeze({
    id: 'glowing_spore_bran_pouch',
    nameZh: '发光菌粉与发酵谷糠袋',
    factionOrigin: '地下蕈农互助会',
    applicableArchetypes: Object.freeze(['walking_mushroom_spore_bridge_cultivator']),
    descZh: '富含麦麸糖分与荧光母孢的饵料袋，撒向暗河浅滩可吸引大型阔伞走路菇聚拢扎根结成弹性踏脚浮桥。',
  }),
  brass_canal_sluice_lever: Object.freeze({
    id: 'brass_canal_sluice_lever',
    nameZh: '水乡黄铜蜗轮水闸曲柄',
    factionOrigin: '沉没水乡市政堰工司',
    applicableArchetypes: Object.freeze(['sunken_canal_sluice_waterwheel_lock']),
    descZh: '专为地下三层古运河石闸打造的黄铜六角摇把，可顺滑啮合排水水车齿轮组降低半淹民居街巷水位。',
  }),
  sheepwool_beeswax_earmuffs: Object.freeze({
    id: 'sheepwool_beeswax_earmuffs',
    nameZh: '双层蜂蜡绵羊绒隔音耳罩',
    factionOrigin: '薇薇安地下温室花房',
    applicableArchetypes: Object.freeze(['mandrake_honey_tea_harvest_bed']),
    descZh: '以厚实绵羊绒浸透温蜂蜡压制的双层护耳罩，可完全隔绝曼德拉草出土瞬间的致命尖啸音波。',
  }),
  warm_ceylon_honey_tea: Object.freeze({
    id: 'warm_ceylon_honey_tea',
    nameZh: '温热野蜂蜜红茶壶',
    factionOrigin: '薇薇安地下温室花房',
    applicableArchetypes: Object.freeze(['mandrake_honey_tea_harvest_bed']),
    descZh: '散发甘甜茶香的温热蜂蜜红茶，浇灌曼德拉草根颈可令百年人形参王酣然沉睡，无伤拔出五倍药力完整块茎。',
  }),
  dwarven_brass_folding_ruler: Object.freeze({
    id: 'dwarven_brass_folding_ruler',
    nameZh: '铜砧黄铜营造折尺',
    factionOrigin: '铜砧石匠营造行会',
    applicableArchetypes: Object.freeze(['dungeon_cleaner_keystone_dovetail_wall']),
    descZh: '镌刻初代营造司燕尾榫模数的黄铜折尺，可精准定位第七列不可移动拱心石并敲出三轻两重维护口令。',
  }),
  hoshino_1924_pocketwatch: Object.freeze({
    id: 'hoshino_1924_pocketwatch',
    nameZh: '古星轨擒纵铜怀表',
    factionOrigin: '星陨观星台先驱遗物',
    applicableArchetypes: Object.freeze(['otherworlder_hexagram_astrolabe_dial']),
    descZh: '表盖内侧镌刻古星轨刻度的无魔力精密发条怀表，指针停摆于 11:42，对应三环浑天六芒星盘的收敛星角相位。',
  }),
});

export const ANCIENT_LABYRINTH_RELIC_TREASURES = Object.freeze([
  Object.freeze({ id: 'relic_astral_sun_astrolabe', nameZh: '古星轨折光金盘', rarity: 'rare', goldValue: 185, bonusDescZh: '奥术与调查检定 +1' }),
  Object.freeze({ id: 'relic_dwarven_mithril_cog_core', nameZh: `古矮人${resolveTerm('material.veinsilver')}机芯`, rarity: 'rare', goldValue: 210, bonusDescZh: '巧手与工匠检定 +2' }),
  Object.freeze({ id: 'relic_four_elements_ember_seal', nameZh: '四元素余烬圣印', rarity: 'very_rare', goldValue: 260, bonusDescZh: '元素法术伤害 +1d4' }),
  Object.freeze({ id: 'relic_sunken_king_jade_signet', nameZh: '沉钟古王镇魂玉佩', rarity: 'very_rare', goldValue: 245, bonusDescZh: '黯蚀与毒素豁免 +2' }),
  Object.freeze({ id: 'relic_titan_forge_pressure_heart', nameZh: '泰坦熔炉恒压火核', rarity: 'very_rare', goldValue: 280, bonusDescZh: '火焰抗性与负重上限 +15kg' }),
]);

/**
 * Authoritative V17 catalog of the 10 Interactive 3D Dungeon Physical Puzzles & Tactical Traps.
 */
export const LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES = Object.freeze({
  astral_refraction_bronze_mirror_array: Object.freeze({
    index: 1,
    archetypeId: 'astral_refraction_bronze_mirror_array',
    type: MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY,
    role: 'puzzle',
    nameZh: '星轨折光铜镜阵',
    categoryLabel: '星轨折光铜镜密室机关',
    opensSecretDoor: true,
    rogueDisarmDC: 13,
    mageArcanaDC: 12,
    warriorStrengthDC: 15,
    preferredClockworkToolId: 'aether_refraction_compass',
    loreZh: '由多座可旋转抛物面古青铜反射镜与星芒接收石门组成的光学机关，校准光束折角即可洞开密室石门。',
  }),
  counterweight_dual_plate_portcullis: Object.freeze({
    index: 2,
    archetypeId: 'counterweight_dual_plate_portcullis',
    type: MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS,
    role: 'puzzle',
    nameZh: '配重双盘压板吊闸',
    categoryLabel: '双盘配重平衡吊闸机关',
    blocksPassageUntilSolved: true,
    targetBalanceKg: 60,
    toleranceKg: 6,
    rogueDisarmDC: 13,
    mageArcanaDC: 14,
    warriorStrengthDC: 14,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    loreZh: '左右成对的青铜秤盘压板通过滑轮铁链联动精铁吊闸，需配平双盘负重或以巧手/巨力锁死棘轮方可升闸通行。',
  }),
  four_element_rune_brazier_sequence: Object.freeze({
    index: 3,
    archetypeId: 'four_element_rune_brazier_sequence',
    type: MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE,
    role: 'puzzle',
    nameZh: '四元素符文火盆按序点燃谜题',
    categoryLabel: '四元素符文火盆序位谜题',
    defaultSequence: Object.freeze(['wind', 'fire', 'water', 'earth']),
    backlashDamageDice: '2d6',
    backlashDamageType: 'Fire',
    rogueDisarmDC: 14,
    mageArcanaDC: 12,
    warriorStrengthDC: 15,
    preferredClockworkToolId: 'aether_refraction_compass',
    loreZh: '环绕古碑陈列的苍风、赤焰、寒潮、厚土四座符文铜火盆，须依碑文灵脉序位依次点燃，错序将引发烈焰反噬。',
  }),
  dwarven_gear_hydraulic_lift_bridge: Object.freeze({
    index: 4,
    archetypeId: 'dwarven_gear_hydraulic_lift_bridge',
    type: MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE,
    role: 'puzzle',
    nameZh: '古矮人齿轮水压升降桥',
    categoryLabel: '古矮人水压齿轮跨渊升降桥',
    blocksPassageUntilSolved: true,
    requiredPressureStages: 3,
    rogueDisarmDC: 13,
    mageArcanaDC: 13,
    warriorStrengthDC: 13,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    loreZh: '横跨地下深渊的古矮人红铜水压活塞与双联大齿轮升降铁桥，需旋开三级水压阀或强力扳动主齿轮升起桥面。',
  }),
  pendulum_guillotine_blade_corridor: Object.freeze({
    index: 5,
    archetypeId: 'pendulum_guillotine_blade_corridor',
    type: MECHANISM_TYPES.PENDULUM_GUILLOTINE_AXE,
    role: 'trap',
    nameZh: '钟摆断头巨刃廊道',
    categoryLabel: '钟摆断头巨刃走廊陷阱',
    rogueDisarmDC: 13,
    mageArcanaDC: 14,
    warriorStrengthDC: 14,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    loreZh: '悬于拱顶齿轮箱下的双弦月精钢断头巨刃，借配重钟摆横扫廊道，可巧手卸除擒纵叉或以巨力卡死主齿轮。',
  }),
  poison_dart_relief_trap_wall: Object.freeze({
    index: 6,
    archetypeId: 'poison_dart_relief_trap_wall',
    type: MECHANISM_TYPES.PRESSURE_POISON_DART_WALL,
    role: 'trap',
    nameZh: '毒矢浮雕机关墙',
    categoryLabel: '蛇首浮雕淬毒排箭墙陷阱',
    rogueDisarmDC: 13,
    mageArcanaDC: 13,
    warriorStrengthDC: 14,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    loreZh: '暗连地面青铜踏板的蛇首石雕机关壁，踩踏瞬间齐射麻痹毒矢，可巧手塞封箭孔、奥术凝冻毒囊或楔死踏板。',
  }),
  collapsing_false_brick_pitfall: Object.freeze({
    index: 7,
    archetypeId: 'collapsing_false_brick_pitfall',
    type: MECHANISM_TYPES.COLLAPSING_FALSE_BRICK_PITFALL,
    role: 'trap',
    nameZh: '坍塌虚砖暗坑',
    categoryLabel: '坍塌虚砌石砖尖刺暗坑',
    rogueDisarmDC: 12,
    mageArcanaDC: 13,
    warriorStrengthDC: 13,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    loreZh: '表面虚掩薄石砖的地下尖刺陷坑，踏足即刻崩塌坠落，可凭察觉识破并以铜楔铆固或横架铁梁安全通行。',
  }),
  necrotic_soul_siphon_totem_pillar: Object.freeze({
    index: 8,
    archetypeId: 'necrotic_soul_siphon_totem_pillar',
    type: MECHANISM_TYPES.NECROTIC_SOUL_SIPHON_TOTEM_PILLAR,
    role: 'trap',
    nameZh: '死灵摄魂图腾柱',
    categoryLabel: '幽冥死灵摄魂脉动图腾柱',
    rogueDisarmDC: 14,
    mageArcanaDC: 12,
    warriorStrengthDC: 14,
    preferredClockworkToolId: 'aether_refraction_compass',
    loreZh: '镶嵌幽绿魂晶的骨雕黑曜图腾柱，周期性迸发摄魂寒波汲取生机，可由法师逆转符文、游荡者摘除魂核或战士砸断柱身。',
  }),
  magma_geyser_pressure_valve: Object.freeze({
    index: 9,
    archetypeId: 'magma_geyser_pressure_valve',
    type: MECHANISM_TYPES.MAGMA_GEYSER_PRESSURE_VALVE,
    role: 'trap',
    nameZh: '熔岩间歇喷泉阀',
    categoryLabel: '地脉高压熔岩间歇喷泉铜阀',
    rogueDisarmDC: 13,
    mageArcanaDC: 13,
    warriorStrengthDC: 13,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    loreZh: '连通火山地脉的裂口高压喷阀，间歇喷涌灼热熔岩火柱，可由战士强拧闭死泄压手轮、巧手锁销或寒霜法术封堵。',
  }),
  breakable_cracked_secret_vault_wall: Object.freeze({
    index: 10,
    archetypeId: 'breakable_cracked_secret_vault_wall',
    type: MECHANISM_TYPES.CRACKED_SECRET_WALL,
    role: 'puzzle_wall',
    nameZh: '可爆破/敲开的裂纹隐藏宝库墙',
    categoryLabel: '可爆破敲开的裂纹隐藏宝库墙',
    blocksPassageUntilSolved: true,
    rogueDisarmDC: 14,
    mageArcanaDC: 12,
    warriorStrengthDC: 13,
    preferredClockworkToolId: 'dwarven_sonic_resonator_charge',
    loreZh: '石缝透出微弱秘宝金芒的龟裂砖墙，可凭战士重锤破壁、法师轰击法术、游荡者抽拔承重楔石或发条共鸣破壁雷炸开。',
  }),
  mimic_chest_acoustic_discerning_puzzle: Object.freeze({
    index: 11,
    archetypeId: 'mimic_chest_acoustic_discerning_puzzle',
    type: MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE,
    role: 'ecological_puzzle',
    nameZh: '宝箱怪辨音卡壳机关',
    categoryLabel: '寄居蟹宝箱怪辨音与铁钎卡壳机关',
    rogueDisarmDC: 12,
    mageArcanaDC: 13,
    warriorStrengthDC: 14,
    perceptionDC: 12,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    preferredEcologicalToolIds: Object.freeze(['chilchuck_iron_piton', 'true_eye_tuning_fork']),
    monsterIngredientDrops: Object.freeze(['mimic_crab_claw_meat']),
    loreZh: '并列古橡木包铁宝箱中潜伏着寄居蟹态拟态宝箱怪，可贴箱倾听甲壳刮擦声、敲击真眼音叉或用精钢卡缝铁钎卡死箱盖缝隙安全制服，收获肥美蟹腿肉与宝箱秘宝。',
  }),
  living_armor_wormwood_smoke_brazier: Object.freeze({
    index: 12,
    archetypeId: 'living_armor_wormwood_smoke_brazier',
    type: MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER,
    role: 'ecological_puzzle',
    nameZh: '苦艾熏香平甲铜炉',
    categoryLabel: '苦艾熏香铜炉平息活动铠甲机关',
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    rogueDisarmDC: 13,
    mageArcanaDC: 13,
    warriorStrengthDC: 15,
    natureDC: 12,
    preferredClockworkToolId: 'aether_refraction_compass',
    preferredEcologicalToolIds: Object.freeze(['wormwood_incense_bundle']),
    monsterIngredientDrops: Object.freeze(['living_armor_colony_mollusk']),
    loreZh: '地下四层回廊哨所的紫铜苦艾草药熏炉与地热蒸汽阀，点燃苦艾熏烟或引地热滚水蒸汽即可令铠甲缝隙内的软体群生虫受激松脱卸甲，免血战拾取老兵罗兰银婚戒与鲜活软体贝肉。',
  }),
  walking_mushroom_spore_bridge_cultivator: Object.freeze({
    index: 13,
    archetypeId: 'walking_mushroom_spore_bridge_cultivator',
    type: MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR,
    role: 'ecological_puzzle',
    nameZh: '走路菇孢子浮桥滩',
    categoryLabel: '暗河走路菇孢子诱引弹性菌伞浮桥机关',
    blocksPassageUntilSolved: true,
    rogueDisarmDC: 13,
    mageArcanaDC: 13,
    warriorStrengthDC: 14,
    natureDC: 11,
    preferredClockworkToolId: 'aether_refraction_compass',
    preferredEcologicalToolIds: Object.freeze(['glowing_spore_bran_pouch']),
    monsterIngredientDrops: Object.freeze(['walking_mushroom_cap', 'walking_mushroom_foot']),
    loreZh: '向地下暗河断桥浅滩撒播发酵谷糠或发光菌粉，吸引大型阔伞走路菇聚拢扎根交叠成天然弹性菌伞踏脚浮桥横渡暗河，并可采集鲜嫩菌伞与菌足。',
  }),
  sunken_canal_sluice_waterwheel_lock: Object.freeze({
    index: 14,
    archetypeId: 'sunken_canal_sluice_waterwheel_lock',
    type: MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK,
    role: 'ecological_puzzle',
    nameZh: '沉没水渠黄铜水闸',
    categoryLabel: '沉没水渠黄铜水闸与排水水车机关',
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    opensSecretDoor: true,
    rogueDisarmDC: 13,
    mageArcanaDC: 13,
    warriorStrengthDC: 13,
    investigationDC: 12,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    preferredEcologicalToolIds: Object.freeze(['brass_canal_sluice_lever']),
    loreZh: '转动地下三层半淹水乡运河的古石闸黄铜蜗轮与排水水车，降低被淹民居街巷水位，显露盲眼银镜工匠托比亚斯的地下玻璃工坊密室门。',
  }),
  mandrake_honey_tea_harvest_bed: Object.freeze({
    index: 15,
    archetypeId: 'mandrake_honey_tea_harvest_bed',
    type: MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED,
    role: 'ecological_puzzle',
    nameZh: '曼德拉草隔音苗圃',
    categoryLabel: '地下花房曼德拉草蜂蜡耳罩与蜂蜜红茶活采苗圃',
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    rogueDisarmDC: 13,
    mageArcanaDC: 13,
    warriorStrengthDC: 15,
    natureDC: 12,
    backlashDamageDice: '3d6',
    backlashDamageType: 'Thunder',
    preferredClockworkToolId: 'aether_refraction_compass',
    preferredEcologicalToolIds: Object.freeze(['warm_ceylon_honey_tea', 'sheepwool_beeswax_earmuffs']),
    monsterIngredientDrops: Object.freeze(['mandrake_tuber_root']),
    loreZh: '地下三层花房温床内的百年人形曼德拉参王，佩戴双层绵羊蜂蜡耳罩或浇灌温热野蜂蜜红茶使其安睡即可无伤滑出；若无护具强拔将引发致命尖啸音波反噬。',
  }),
  dungeon_cleaner_keystone_dovetail_wall: Object.freeze({
    index: 16,
    archetypeId: 'dungeon_cleaner_keystone_dovetail_wall',
    type: MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL,
    role: 'ecological_puzzle_wall',
    nameZh: '清道夫燕尾拱心墙',
    categoryLabel: '迷宫清道夫燕尾榫拱心石节拍密码墙',
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    blocksPassageUntilSolved: true,
    rogueDisarmDC: 13,
    mageArcanaDC: 13,
    warriorStrengthDC: 16,
    investigationDC: 12,
    backlashDamageDice: '2d8',
    backlashDamageType: 'Acid',
    preferredClockworkToolId: 'aether_refraction_compass',
    preferredEcologicalToolIds: Object.freeze(['dwarven_brass_folding_ruler', 'true_eye_tuning_fork']),
    monsterIngredientDrops: Object.freeze(['dungeon_beetle_honey_sac']),
    loreZh: '五层石匠行会厅承重剪力密码墙，暴力砸墙会惊动清道夫硅虫群连夜抢修反击；唯有按矮人折尺线索以“三轻两重”轻叩第七列燕尾榫拱心石，拟态砖甲虫便会整齐退开让出深层隐藏捷径。',
  }),
  subterranean_cottage_hearth_stewpot_station: Object.freeze({
    index: 17,
    archetypeId: 'subterranean_cottage_hearth_stewpot_station',
    type: MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION,
    role: 'subterranean_living_device',
    nameZh: '石庐壁炉铁锅炊事台',
    categoryLabel: '地下石庐壁炉与铸铁锅地下料理台',
    rogueDisarmDC: 10,
    mageArcanaDC: 10,
    warriorStrengthDC: 10,
    survivalDC: 10,
    preferredClockworkToolId: 'clockwork_gear_jammer',
    loreZh: '建于迷宫岩洞内的石砌民居壁炉与悬吊铸铁大锅，添柴生火即可直接投入魔物食材炖煮热汤，恢复生命与法术位、驱散寒湿疲惫，并可在壁炉木架发现前人留下的冒险手记。',
  }),
  otherworlder_hexagram_astrolabe_dial: Object.freeze({
    index: 18,
    archetypeId: 'otherworlder_hexagram_astrolabe_dial',
    type: MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL,
    role: 'ecological_puzzle',
    nameZh: '三环浑天星盘台',
    categoryLabel: '古观星师三环浑天六芒星盘台',
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    opensSecretDoor: true,
    targetRingAngles: Object.freeze([11, 4, 2]),
    rogueDisarmDC: 14,
    mageArcanaDC: 13,
    warriorStrengthDC: 15,
    investigationDC: 13,
    preferredClockworkToolId: 'aether_refraction_compass',
    preferredEcologicalToolIds: Object.freeze(['hoshino_1924_pocketwatch']),
    loreZh: '第六层沉没尖塔书斋的三层微体素符文浑天六芒星盘，对照古星轨擒纵铜怀表 11:42 停摆刻度的收敛星角旋转三环对位，即可开启隐藏观星秘宝匣。',
  }),
});

export const LABYRINTH_TEN_PUZZLE_TRAP_LIST = Object.freeze(
  Object.values(LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES)
);

export const LABYRINTH_EIGHTEEN_PUZZLE_AND_TRAP_ARCHETYPES = LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES;
export const LABYRINTH_EIGHTEEN_PUZZLE_TRAP_LIST = LABYRINTH_TEN_PUZZLE_TRAP_LIST;

export const DUNGEON_MESHI_ECOLOGICAL_PUZZLE_ARCHETYPES = Object.freeze({
  mimic_chest_acoustic_discerning_puzzle: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.mimic_chest_acoustic_discerning_puzzle,
  living_armor_wormwood_smoke_brazier: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.living_armor_wormwood_smoke_brazier,
  walking_mushroom_spore_bridge_cultivator: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.walking_mushroom_spore_bridge_cultivator,
  sunken_canal_sluice_waterwheel_lock: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.sunken_canal_sluice_waterwheel_lock,
  mandrake_honey_tea_harvest_bed: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.mandrake_honey_tea_harvest_bed,
  dungeon_cleaner_keystone_dovetail_wall: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.dungeon_cleaner_keystone_dovetail_wall,
  subterranean_cottage_hearth_stewpot_station: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.subterranean_cottage_hearth_stewpot_station,
  otherworlder_hexagram_astrolabe_dial: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.otherworlder_hexagram_astrolabe_dial,
});

export const DUNGEON_MESHI_ECOLOGICAL_PUZZLE_LIST = Object.freeze(
  Object.values(DUNGEON_MESHI_ECOLOGICAL_PUZZLE_ARCHETYPES)
);

export const CONSTELLATION_SYMBOLS = Object.freeze([
  { index: 0, id: 'cinder_crown', label: '裂冠座', runeHex: 0x38bdf8 },
  { index: 1, id: 'winter_eclipse', label: '冬至食相', runeHex: 0xa855f7 },
  { index: 2, id: 'sunken_bell', label: '沉钟座', runeHex: 0xfbbf24 },
  { index: 3, id: 'iron_anvil', label: '冷铁砧座', runeHex: 0x34d399 },
]);

export const WALL_SHATTER_SPELLS = Object.freeze([
  'shatter',
  'thunderwave',
  'fireball',
  'sculpt_spells_fireball',
]);

export const LABYRINTH_GAUNTLET_TRAP_ARCHETYPES = Object.freeze({
  pendulum_guillotine_axe: Object.freeze({
    archetypeId: 'pendulum_guillotine_axe',
    type: MECHANISM_TYPES.PENDULUM_GUILLOTINE_AXE,
    categoryLabel: '3D摆锤断头巨斧',
    name: '断头台双刃摆锤巨斧',
    icon: ICON_KEYS.SWORD,
    baseSpotDC: 11,
    baseDisarmDC: 13,
    baseJumpEvadeDC: 12,
    baseSaveDC: 13,
    saveAbility: 'DEX',
    jumpSkill: '特技',
    triggerRadiusM: 1.65,
    baseDamageDice: '2d8',
    damageType: 'Slashing',
    cyclePeriodSec: 2.6,
    swingSpeed: 2.45,
    maxSwingRad: 1.12,
    lore: '悬挂于拱廊横梁之上的精钢双弦月断头巨斧，借钟摆配重往复劈斩过道，可凭游荡者巧手锁死棘轮或看准时机翻跃闪避。',
  }),
  periodic_spike_flip_slab: Object.freeze({
    archetypeId: 'periodic_spike_flip_slab',
    type: MECHANISM_TYPES.SPIKE_FLIP_SLAB,
    categoryLabel: '周期性尖刺翻转石板',
    name: '翻转寒铁尖刺陷阱砖',
    icon: ICON_KEYS.BOOT,
    baseSpotDC: 12,
    baseDisarmDC: 13,
    baseJumpEvadeDC: 12,
    baseSaveDC: 13,
    saveAbility: 'DEX',
    jumpSkill: '运动',
    triggerRadiusM: 1.55,
    baseDamageDice: '2d6',
    damageType: 'Piercing',
    cyclePeriodSec: 3.2,
    activeDutyRatio: 0.34,
    lore: '暗藏翻转配重轴的迷宫方砖，底部焊有九根淬火钢刺，周期性猛然翻转刺出地面。',
  }),
  dragon_maw_flame_relief: Object.freeze({
    archetypeId: 'dragon_maw_flame_relief',
    type: MECHANISM_TYPES.DRAGON_MAW_FLAME_RELIEF,
    categoryLabel: '吐火龙首壁雕',
    name: '赤铜龙首喷火壁雕',
    icon: ICON_KEYS.FIREBALL,
    baseSpotDC: 12,
    baseDisarmDC: 14,
    baseJumpEvadeDC: 13,
    baseSaveDC: 14,
    saveAbility: 'DEX',
    jumpSkill: '特技',
    triggerRadiusM: 2.15,
    baseDamageDice: '3d6',
    damageType: 'Fire',
    cyclePeriodSec: 4.0,
    activeDutyRatio: 0.38,
    lore: '镶嵌于回廊高墙的赤铜恶龙浮雕，下颚随地脉火压周期性张开，喷吐横扫甬道的炽烈火柱。',
  }),
  pressure_poison_dart_wall: Object.freeze({
    archetypeId: 'pressure_poison_dart_wall',
    type: MECHANISM_TYPES.PRESSURE_POISON_DART_WALL,
    categoryLabel: '压力板毒箭机关',
    name: '蛇首踏板淬毒排箭壁',
    icon: ICON_KEYS.EYE,
    baseSpotDC: 13,
    baseDisarmDC: 13,
    baseJumpEvadeDC: 12,
    baseSaveDC: 13,
    saveAbility: 'CON',
    jumpSkill: '运动',
    triggerRadiusM: 1.6,
    baseDamageDice: '2d6',
    damageType: 'Poison',
    appliesCondition: 'poisoned',
    cyclePeriodSec: 0,
    lore: '微陷半指的青铜弹簧踏板，踩中瞬间两侧墙孔齐射涂满蕈窟麻痹毒液的吹箭。',
  }),
  arcane_laser_barrier: Object.freeze({
    archetypeId: 'arcane_laser_barrier',
    type: MECHANISM_TYPES.ARCANE_LASER_BARRIER,
    categoryLabel: '奥术射线栅栏',
    name: '魔网棱镜奥术射线栅栏',
    icon: ICON_KEYS.LIGHTNING,
    baseSpotDC: 10,
    baseDisarmDC: 14,
    baseJumpEvadeDC: 13,
    baseSaveDC: 14,
    saveAbility: 'DEX',
    jumpSkill: '特技',
    triggerRadiusM: 1.75,
    baseDamageDice: '2d8',
    damageType: 'Force',
    cyclePeriodSec: 2.8,
    activeDutyRatio: 0.72,
    lore: '由成对黑曜发射方尖碑投射的高能奥术光束栅栏，上下扫掠封锁通道，可用巧手或奥术短接符文晶核。',
  }),
  collapsing_false_brick_pitfall: Object.freeze({
    archetypeId: 'collapsing_false_brick_pitfall',
    type: MECHANISM_TYPES.COLLAPSING_FALSE_BRICK_PITFALL,
    categoryLabel: '坍塌虚砖暗坑',
    name: '坍塌虚砌尖刺暗坑',
    icon: ICON_KEYS.BOOT,
    baseSpotDC: 12,
    baseDisarmDC: 12,
    baseJumpEvadeDC: 12,
    baseSaveDC: 13,
    saveAbility: 'DEX',
    jumpSkill: '运动',
    triggerRadiusM: 1.65,
    baseDamageDice: '2d8',
    damageType: 'Piercing',
    appliesCondition: 'restrained',
    cyclePeriodSec: 0,
    lore: '表面铺设风化薄脆虚砖的暗刺深坑，踩踏瞬间砖面崩裂坠入铁刺坑底，可巧手楔固、力量架梁或助跑飞跃。',
  }),
  necrotic_soul_siphon_totem_pillar: Object.freeze({
    archetypeId: 'necrotic_soul_siphon_totem_pillar',
    type: MECHANISM_TYPES.NECROTIC_SOUL_SIPHON_TOTEM_PILLAR,
    categoryLabel: '死灵摄魂图腾柱',
    name: '幽冥死灵摄魂图腾柱',
    icon: ICON_KEYS.SKULL,
    baseSpotDC: 11,
    baseDisarmDC: 14,
    baseJumpEvadeDC: 13,
    baseSaveDC: 13,
    saveAbility: 'WIS',
    jumpSkill: '特技',
    triggerRadiusM: 2.25,
    baseDamageDice: '2d8',
    damageType: 'Necrotic',
    appliesCondition: 'frightened',
    cyclePeriodSec: 3.4,
    activeDutyRatio: 0.55,
    lore: '周期性放射幽绿摄魂波纹的死灵骨雕图腾柱，可由法师奥术逆转摄魂符文、游荡者摘取魂晶或战士巨力砸断。',
  }),
  magma_geyser_pressure_valve: Object.freeze({
    archetypeId: 'magma_geyser_pressure_valve',
    type: MECHANISM_TYPES.MAGMA_GEYSER_PRESSURE_VALVE,
    categoryLabel: '熔岩间歇喷泉阀',
    name: '地脉熔岩间歇喷泉铜阀',
    icon: ICON_KEYS.FIREBALL,
    baseSpotDC: 11,
    baseDisarmDC: 13,
    baseJumpEvadeDC: 12,
    baseSaveDC: 14,
    saveAbility: 'DEX',
    jumpSkill: '运动',
    triggerRadiusM: 2.05,
    baseDamageDice: '3d6',
    damageType: 'Fire',
    appliesCondition: 'burning',
    cyclePeriodSec: 3.8,
    activeDutyRatio: 0.42,
    lore: '连通地下熔岩脉的高压红铜泄压喷阀，周期性喷涌炽烈岩浆火柱，可由战士强拧卡死手轮或巧手锁销封堵。',
  }),
});

const RANK_TRAP_SCALING = Object.freeze({
  E: { dcAdd: 0, dice: '2d6', xp: 75 },
  C: { dcAdd: 1, dice: '3d6', xp: 110 },
  A: { dcAdd: 3, dice: '4d6', xp: 160 },
  S: { dcAdd: 4, dice: '5d6', xp: 220 },
  SS: { dcAdd: 6, dice: '6d6', xp: 300 },
});

/**
 * Creates a difficulty-scaled procedural labyrinth trap / puzzle mechanism definition
 * compatible with both `buildMechanism3DMesh` and `DungeonMechanismController`.
 */
export function createLabyrinthTrapInstanceDef(
  archetypeOrType,
  instanceId,
  worldPos,
  {
    difficultyRank = 'E',
    yaw = 0,
    phaseOffset = 0,
    settlementId = 'deepwell_labyrinth',
    initialDialIndex = 0,
    targetDialIndex = 1,
    initialState = 'armed',
  } = {}
) {
  const rankCfg = RANK_TRAP_SCALING[difficultyRank] || RANK_TRAP_SCALING.E;
  const relicIdx = Math.abs(String(instanceId || archetypeOrType).split('').reduce((a, c) => ((a * 31 + c.charCodeAt(0)) | 0), 7)) % ANCIENT_LABYRINTH_RELIC_TREASURES.length;
  const baseRelic = ANCIENT_LABYRINTH_RELIC_TREASURES[relicIdx];
  const buildRelicReward = (mult = 1.0, flag = null) => Object.freeze({
    xp: Math.round(rankCfg.xp * mult),
    gold: Math.round((baseRelic.goldValue + rankCfg.dcAdd * 35) * mult),
    ancientRelic: Object.freeze({
      id: `${baseRelic.id}_${difficultyRank.toLowerCase()}`,
      nameZh: `${difficultyRank}阶${baseRelic.nameZh}`,
      rarity: baseRelic.rarity,
      bonusDescZh: baseRelic.bonusDescZh,
    }),
    ...(flag ? { flag } : {}),
  });

  if (
    archetypeOrType === MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY ||
    archetypeOrType === 'astral_refraction_bronze_mirror_array'
  ) {
    const arcanaDC = 12 + rankCfg.dcAdd;
    const sleightDC = 13 + rankCfg.dcAdd;
    const athleticsDC = 14 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY,
      archetypeId: 'astral_refraction_bronze_mirror_array',
      categoryLabel: '星轨折光铜镜阵',
      name: `${difficultyRank}阶星轨折光铜镜阵`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SCROLL,
      initialDialIndex: Number(initialDialIndex) & 3,
      targetDialIndex: ((Number(targetDialIndex) || 2) & 3) === (Number(initialDialIndex) & 3)
        ? ((Number(initialDialIndex) + 2) & 3)
        : (Number(targetDialIndex) & 3),
      solveSkill: '奥术',
      solveDC: arcanaDC,
      disarmDC: sleightDC,
      athleticsDC,
      preferredClockworkToolId: 'aether_refraction_compass',
      opensSecretDoor: true,
      unlocksReward: buildRelicReward(1.35, `solved_${instanceId}`),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.astral_refraction_bronze_mirror_array.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS ||
    archetypeOrType === 'counterweight_dual_plate_portcullis'
  ) {
    const sleightDC = 13 + rankCfg.dcAdd;
    const arcanaDC = 14 + rankCfg.dcAdd;
    const athleticsDC = 14 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS,
      archetypeId: 'counterweight_dual_plate_portcullis',
      categoryLabel: '配重双盘压板吊闸',
      name: `${difficultyRank}阶配重双盘压板吊闸`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SHIELD,
      initialState: initialState === 'open' ? 'open' : 'closed',
      initialLeftWeightKg: 25,
      initialRightWeightKg: 60,
      targetBalanceKg: 60,
      toleranceKg: 6,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      athleticsDC,
      preferredClockworkToolId: 'clockwork_gear_jammer',
      unlocksReward: buildRelicReward(1.25, `solved_${instanceId}`),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.counterweight_dual_plate_portcullis.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE ||
    archetypeOrType === 'four_element_rune_brazier_sequence'
  ) {
    const arcanaDC = 12 + rankCfg.dcAdd;
    const sleightDC = 14 + rankCfg.dcAdd;
    const athleticsDC = 15 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE,
      archetypeId: 'four_element_rune_brazier_sequence',
      categoryLabel: '四元素符文火盆按序点燃谜题',
      name: `${difficultyRank}阶四元素符文火盆阵`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.FIREBALL,
      targetSequence: Object.freeze(['wind', 'fire', 'water', 'earth']),
      damageDice: rankCfg.dice || '2d6',
      damageType: 'Fire',
      saveDC: 12 + rankCfg.dcAdd,
      saveAbility: 'DEX',
      solveSkill: '奥术',
      solveDC: arcanaDC,
      disarmDC: sleightDC,
      athleticsDC,
      preferredClockworkToolId: 'aether_refraction_compass',
      unlocksReward: buildRelicReward(1.4, `solved_${instanceId}`),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.four_element_rune_brazier_sequence.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE ||
    archetypeOrType === 'dwarven_gear_hydraulic_lift_bridge'
  ) {
    const athleticsDC = 13 + rankCfg.dcAdd;
    const sleightDC = 13 + rankCfg.dcAdd;
    const arcanaDC = 13 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE,
      archetypeId: 'dwarven_gear_hydraulic_lift_bridge',
      categoryLabel: '古矮人齿轮水压升降桥',
      name: `${difficultyRank}阶古矮人齿轮水压升降桥`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SHIELD,
      initialState: initialState === 'open' ? 'open' : 'closed',
      requiredPressureStages: 3,
      athleticsDC,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      preferredClockworkToolId: 'clockwork_gear_jammer',
      bridgedFloorSpan: Object.freeze({ widthM: 3.4, lengthM: 4.8 }),
      unlocksReward: buildRelicReward(1.3, `solved_${instanceId}`),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.dwarven_gear_hydraulic_lift_bridge.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.CRACKED_SECRET_WALL ||
    archetypeOrType === 'cracked_secret_wall' ||
    archetypeOrType === 'breakable_cracked_secret_vault_wall'
  ) {
    const athleticsDC = 13 + rankCfg.dcAdd;
    const sleightDC = 14 + rankCfg.dcAdd;
    const arcanaDC = 12 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.CRACKED_SECRET_WALL,
      archetypeId: 'breakable_cracked_secret_vault_wall',
      categoryLabel: '可爆破/敲开的裂纹隐藏宝库墙',
      name: `${difficultyRank}阶裂纹隐藏宝库封墙`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.HAMMER || ICON_KEYS.SWORD,
      perceptionDC: 11 + rankCfg.dcAdd,
      athleticsDC,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      maxHp: 20 + rankCfg.dcAdd * 5,
      preferredClockworkToolId: 'dwarven_sonic_resonator_charge',
      unlocksReward: buildRelicReward(1.5, `breached_${instanceId}`),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.breakable_cracked_secret_vault_wall.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE ||
    archetypeOrType === 'mimic_chest_acoustic_discerning_puzzle'
  ) {
    const perceptionDC = 12 + rankCfg.dcAdd;
    const sleightDC = 12 + rankCfg.dcAdd;
    const arcanaDC = 13 + rankCfg.dcAdd;
    const athleticsDC = 14 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE,
      archetypeId: 'mimic_chest_acoustic_discerning_puzzle',
      categoryLabel: '寄居蟹宝箱怪听音辨伪与铁钎卡壳机关',
      name: `${difficultyRank}阶并列古宝箱与拟态宝箱怪辨伪台`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.EYE,
      perceptionDC,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      athleticsDC,
      saveDC: 13 + rankCfg.dcAdd,
      saveAbility: 'DEX',
      damageDice: rankCfg.dice || '2d8',
      damageType: 'Piercing',
      mimicChestSide: 'right',
      preferredClockworkToolId: 'clockwork_gear_jammer',
      preferredEcologicalToolIds: Object.freeze(['chilchuck_iron_piton', 'true_eye_tuning_fork']),
      monsterIngredientDrops: Object.freeze([
        Object.freeze({ ingredientId: 'mimic_crab_claw_meat', nameZh: '宝箱怪肥美蟹腿肉', quantity: 2, preprocessed: true }),
      ]),
      unlocksReward: buildRelicReward(1.4, `solved_${instanceId}`),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.mimic_chest_acoustic_discerning_puzzle.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER ||
    archetypeOrType === 'living_armor_wormwood_smoke_brazier'
  ) {
    const natureDC = 12 + rankCfg.dcAdd;
    const sleightDC = 13 + rankCfg.dcAdd;
    const arcanaDC = 13 + rankCfg.dcAdd;
    const athleticsDC = 15 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER,
      archetypeId: 'living_armor_wormwood_smoke_brazier',
      categoryLabel: '苦艾熏香铜炉平息活动铠甲群落机关',
      name: `${difficultyRank}阶哨所苦艾熏香铜炉与活动铠甲群落`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SHIELD,
      sagaThreadId: 'saga_03_living_armor_old_veteran',
      sagaUnlockFlags: Object.freeze(['saga_03_wedding_ring_recovered', 'lore_saga03_living_armor_garrison_letter_read']),
      keepsakeItem: Object.freeze({
        id: 'veteran_roland_silver_wedding_ring',
        nameZh: '罗兰刻名银婚戒',
        sagaThreadId: 'saga_03_living_armor_old_veteran',
      }),
      natureDC,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      athleticsDC,
      damageDice: rankCfg.dice || '2d6',
      damageType: 'Slashing',
      preferredClockworkToolId: 'aether_refraction_compass',
      preferredEcologicalToolIds: Object.freeze(['wormwood_incense_bundle']),
      monsterIngredientDrops: Object.freeze([
        Object.freeze({ ingredientId: 'living_armor_colony_mollusk', nameZh: '活动铠甲鲜活软体贝肉', quantity: 3, preprocessed: true }),
      ]),
      unlocksReward: buildRelicReward(1.4, 'saga_03_wedding_ring_recovered'),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.living_armor_wormwood_smoke_brazier.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR ||
    archetypeOrType === 'walking_mushroom_spore_bridge_cultivator'
  ) {
    const natureDC = 11 + rankCfg.dcAdd;
    const sleightDC = 13 + rankCfg.dcAdd;
    const arcanaDC = 13 + rankCfg.dcAdd;
    const athleticsDC = 14 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR,
      archetypeId: 'walking_mushroom_spore_bridge_cultivator',
      categoryLabel: '暗河走路菇孢子诱引浮桥机关',
      name: `${difficultyRank}阶暗河走路菇孢子诱引浮桥滩`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.BOOT,
      initialState: initialState === 'open' ? 'open' : 'closed',
      blocksPassageUntilSolved: true,
      bridgedFloorSpan: Object.freeze({ widthM: 2.8, lengthM: 5.2, surfaceType: 'elastic_mushroom_caps' }),
      natureDC,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      athleticsDC,
      preferredClockworkToolId: 'aether_refraction_compass',
      preferredEcologicalToolIds: Object.freeze(['glowing_spore_bran_pouch']),
      monsterIngredientDrops: Object.freeze([
        Object.freeze({ ingredientId: 'walking_mushroom_cap', nameZh: '阔伞走路菇肥厚菌盖', quantity: 2, preprocessed: true }),
        Object.freeze({ ingredientId: 'walking_mushroom_foot', nameZh: '走路菇脆嫩双足菌柄', quantity: 2, preprocessed: true }),
      ]),
      unlocksReward: buildRelicReward(1.3, `bridged_${instanceId}`),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.walking_mushroom_spore_bridge_cultivator.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK ||
    archetypeOrType === 'sunken_canal_sluice_waterwheel_lock'
  ) {
    const investigationDC = 12 + rankCfg.dcAdd;
    const athleticsDC = 13 + rankCfg.dcAdd;
    const sleightDC = 13 + rankCfg.dcAdd;
    const arcanaDC = 13 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK,
      archetypeId: 'sunken_canal_sluice_waterwheel_lock',
      categoryLabel: '沉没水乡黄铜水闸绞盘与水车排水机关',
      name: `${difficultyRank}阶沉没水乡黄铜水闸与排水水车`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SHIELD,
      initialState: initialState === 'open' ? 'open' : 'closed',
      sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
      sagaUnlockFlags: Object.freeze(['lore_saga05_cockatrice_mirror_notes_read', 'saga_05_canal_sluice_drained']),
      revealedSecretDoorId: 'tobias_silver_mirror_cellar_door',
      waterLevelDeltaM: -0.85,
      opensSecretDoor: true,
      investigationDC,
      athleticsDC,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      preferredClockworkToolId: 'clockwork_gear_jammer',
      preferredEcologicalToolIds: Object.freeze(['brass_canal_sluice_lever']),
      unlocksReward: buildRelicReward(1.45, 'saga_05_canal_sluice_drained'),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.sunken_canal_sluice_waterwheel_lock.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED ||
    archetypeOrType === 'mandrake_honey_tea_harvest_bed'
  ) {
    const natureDC = 12 + rankCfg.dcAdd;
    const sleightDC = 13 + rankCfg.dcAdd;
    const arcanaDC = 13 + rankCfg.dcAdd;
    const athleticsDC = 15 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED,
      archetypeId: 'mandrake_honey_tea_harvest_bed',
      categoryLabel: '地下花房曼德拉草隔音活采苗圃',
      name: `${difficultyRank}阶地下花房百年曼德拉参王苗圃`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.HEAL,
      sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
      sagaUnlockFlags: Object.freeze(['saga_07_mandrake_gently_harvested', 'lore_saga07_mandrake_earmuff_notes_read']),
      keepsakeItem: Object.freeze({
        id: 'century_mandrake_king_living_tuber',
        nameZh: '百年酣睡曼德拉参',
        potencyMultiplier: 5.0,
        sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
      }),
      natureDC,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      athleticsDC,
      saveDC: 14 + rankCfg.dcAdd,
      saveAbility: 'CON',
      damageDice: rankCfg.dice || '3d6',
      damageType: 'Thunder',
      appliesCondition: 'stunned',
      preferredClockworkToolId: 'aether_refraction_compass',
      preferredEcologicalToolIds: Object.freeze(['warm_ceylon_honey_tea', 'sheepwool_beeswax_earmuffs']),
      monsterIngredientDrops: Object.freeze([
        Object.freeze({ ingredientId: 'mandrake_tuber_root', nameZh: '安睡无伤活采曼德拉参根', quantity: 2, preprocessed: true }),
      ]),
      unlocksReward: buildRelicReward(1.45, 'saga_07_mandrake_gently_harvested'),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.mandrake_honey_tea_harvest_bed.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL ||
    archetypeOrType === 'dungeon_cleaner_keystone_dovetail_wall'
  ) {
    const investigationDC = 12 + rankCfg.dcAdd;
    const sleightDC = 13 + rankCfg.dcAdd;
    const arcanaDC = 13 + rankCfg.dcAdd;
    const athleticsDC = 16 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL,
      archetypeId: 'dungeon_cleaner_keystone_dovetail_wall',
      categoryLabel: '迷宫清道夫不可移动拱心石密码墙',
      name: `${difficultyRank}阶清道夫第七列燕尾榫拱心石密码墙`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.HAMMER || ICON_KEYS.SWORD,
      initialState: initialState === 'open' ? 'open' : 'closed',
      blocksPassageUntilSolved: true,
      sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
      sagaUnlockFlags: Object.freeze(['saga_10_golem_recalibrated', 'lore_v18_subterranean_houses_origin_read']),
      targetKeystoneColumn: 7,
      targetKnockRhythm: 'three_light_two_heavy',
      opensDeepShortcut: true,
      investigationDC,
      disarmDC: sleightDC,
      solveDC: arcanaDC,
      athleticsDC,
      damageDice: rankCfg.dice || '2d8',
      damageType: 'Acid',
      preferredClockworkToolId: 'aether_refraction_compass',
      preferredEcologicalToolIds: Object.freeze(['dwarven_brass_folding_ruler', 'true_eye_tuning_fork']),
      monsterIngredientDrops: Object.freeze([
        Object.freeze({ ingredientId: 'dungeon_beetle_honey_sac', nameZh: '迷宫拟态砖甲虫甘露蜜囊', quantity: 2, preprocessed: true }),
      ]),
      unlocksReward: buildRelicReward(1.5, 'saga_10_golem_recalibrated'),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.dungeon_cleaner_keystone_dovetail_wall.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION ||
    archetypeOrType === 'subterranean_cottage_hearth_stewpot_station'
  ) {
    const survivalDC = 10 + Math.floor(rankCfg.dcAdd * 0.5);
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION,
      archetypeId: 'subterranean_cottage_hearth_stewpot_station',
      categoryLabel: '地下石庐壁炉与铸铁锅地下料理台',
      name: `${difficultyRank}阶石庐壁炉铸铁炖锅炊事台`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.HEAL,
      survivalDC,
      disarmDC: survivalDC,
      solveDC: survivalDC,
      athleticsDC: survivalDC,
      healFormula: '2d8+8',
      restoresSpellSlotLevel: 1,
      clearsFatigueConditions: Object.freeze(['cold_damp_fatigue', 'chilled', 'exhaustion', 'poisoned']),
      mantelpieceLoreBookId: 'predecessor_subterranean_hearth_journal',
      mantelpieceJournalItem: Object.freeze({
        id: 'predecessor_subterranean_hearth_journal',
        nameZh: '《深井石庐炊事手记》',
        unlockFlag: 'lore_v18_subterranean_houses_origin_read',
      }),
      sagaUnlockFlags: Object.freeze(['lore_v18_subterranean_houses_origin_read']),
      preferredClockworkToolId: 'clockwork_gear_jammer',
      unlocksReward: buildRelicReward(1.2, `hearth_rested_${instanceId}`),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.subterranean_cottage_hearth_stewpot_station.loreZh,
    });
  }

  if (
    archetypeOrType === MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL ||
    archetypeOrType === 'otherworlder_hexagram_astrolabe_dial'
  ) {
    const arcanaDC = 13 + rankCfg.dcAdd;
    const investigationDC = 13 + rankCfg.dcAdd;
    const sleightDC = 14 + rankCfg.dcAdd;
    const athleticsDC = 15 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL,
      archetypeId: 'otherworlder_hexagram_astrolabe_dial',
      categoryLabel: '古观星师三环浑天六芒星盘台',
      name: `${difficultyRank}阶三环浑天六芒星盘台`,
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SCROLL,
      sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
      sagaUnlockFlags: Object.freeze(['saga_02_hexagram_solved', 'saga_02_watch_key_unlocked']),
      targetWatchTime: '11:42',
      targetRingAngles: Object.freeze([11, 4, 2]),
      opensSecretDoor: true,
      keepsakeItem: Object.freeze({
        id: 'hoshino_otherworld_calculus_astrolabe_coffer',
        nameZh: '古观星师星轨秘宝匣',
        sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
      }),
      solveSkill: '奥术',
      solveDC: arcanaDC,
      investigationDC,
      disarmDC: sleightDC,
      athleticsDC,
      preferredClockworkToolId: 'aether_refraction_compass',
      preferredEcologicalToolIds: Object.freeze(['hoshino_1924_pocketwatch']),
      unlocksReward: buildRelicReward(1.55, 'saga_02_hexagram_solved'),
      lore: LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES.otherworlder_hexagram_astrolabe_dial.loreZh,
    });
  }

  if (archetypeOrType === 'pendulum_guillotine_blade_corridor') {
    archetypeOrType = 'pendulum_guillotine_axe';
  } else if (archetypeOrType === 'poison_dart_relief_trap_wall') {
    archetypeOrType = 'pressure_poison_dart_wall';
  }

  if (archetypeOrType === MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR || archetypeOrType === 'light_refraction_prism_pillar') {
    const solveDC = 12 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR,
      categoryLabel: '光线折射符文石柱',
      name: '星辉棱镜折射符文台',
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SCROLL,
      initialDialIndex: Number(initialDialIndex) & 3,
      targetDialIndex: Number(targetDialIndex) & 3,
      solveSkill: '奥术',
      solveDC,
      checkLabel: formatBG3CheckOption('奥术', solveDC, '推算魔网折射角，将水晶棱镜转至共鸣方位导通暗门光束。'),
      unlocksReward: { xp: rankCfg.xp },
      lore: '顶嵌多面星辉水晶棱镜的旋转石柱，将奥术光束折射汇聚至封印接收器即可开启隐藏宝库暗门。',
    });
  }

  if (archetypeOrType === MECHANISM_TYPES.ANTI_CRYSTAL_OBELISK || archetypeOrType === 'anti_crystal_obelisk') {
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.ANTI_CRYSTAL_OBELISK,
      categoryLabel: '反魔法转移水晶柱',
      name: '绯紫反转移封锁水晶柱',
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SKULL,
      initialState: 'active',
      unlocksReward: { xp: rankCfg.xp * 2 },
      lore: '散发不祥紫红脉动的反魔法水晶簇，激活期间彻底阻断转移水晶与撤退法术，唯有肃清伏击怪物潮方会崩解。',
    });
  }

  if (archetypeOrType === MECHANISM_TYPES.PORTCULLIS_SLAM_GATE || archetypeOrType === 'portcullis_slam_gate') {
    const athleticsDC = 14 + rankCfg.dcAdd;
    return Object.freeze({
      id: instanceId,
      type: MECHANISM_TYPES.PORTCULLIS_SLAM_GATE,
      categoryLabel: '伏击精铁落闸门',
      name: '迷宫封门精铁尖刺栅闸',
      settlementId,
      worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
      yaw: Number(yaw) || 0,
      icon: ICON_KEYS.SHIELD,
      athleticsDC,
      initialState: initialState === 'closed' ? 'closed' : 'open',
      unlocksReward: { xp: Math.round(rankCfg.xp * 0.5) },
      lore: '嵌于迷宫拱门槽内的千斤精铁落闸，触发怪物房伏击时瞬间轰然砸落封死退路。',
    });
  }

  const arch =
    LABYRINTH_GAUNTLET_TRAP_ARCHETYPES[archetypeOrType] ||
    Object.values(LABYRINTH_GAUNTLET_TRAP_ARCHETYPES).find((a) => a.type === archetypeOrType) ||
    LABYRINTH_GAUNTLET_TRAP_ARCHETYPES.pendulum_guillotine_axe;

  const spotDC = arch.baseSpotDC + rankCfg.dcAdd;
  const disarmDC = arch.baseDisarmDC + rankCfg.dcAdd;
  const jumpEvadeDC = arch.baseJumpEvadeDC + rankCfg.dcAdd;
  const saveDC = arch.baseSaveDC + rankCfg.dcAdd;

  return Object.freeze({
    id: instanceId,
    type: arch.type,
    archetypeId: arch.archetypeId,
    categoryLabel: arch.categoryLabel,
    name: `${difficultyRank}阶${arch.name}`,
    settlementId,
    worldPos: Object.freeze({ x: Number(worldPos?.x) || 0, y: Number(worldPos?.y) || 0, z: Number(worldPos?.z) || 0 }),
    yaw: Number(yaw) || 0,
    phaseOffset: Number(phaseOffset) || 0,
    icon: arch.icon,
    spotDC,
    disarmDC,
    jumpEvadeDC,
    jumpSkill: arch.jumpSkill || '特技',
    saveDC,
    saveAbility: arch.saveAbility || 'DEX',
    triggerRadiusM: arch.triggerRadiusM,
    damageDice: rankCfg.dice || arch.baseDamageDice,
    damageType: arch.damageType,
    appliesCondition: arch.appliesCondition || null,
    cyclePeriodSec: arch.cyclePeriodSec || 0,
    activeDutyRatio: arch.activeDutyRatio ?? 0.5,
    swingSpeed: arch.swingSpeed || 2.45,
    maxSwingRad: arch.maxSwingRad || 1.12,
    solveDC: disarmDC,
    athleticsDC: disarmDC + 1,
    preferredClockworkToolId:
      arch.type === MECHANISM_TYPES.NECROTIC_SOUL_SIPHON_TOTEM_PILLAR
        ? 'aether_refraction_compass'
        : 'clockwork_gear_jammer',
    spotLabel: formatBG3CheckOption('察觉', spotDC, `识破【${arch.name}】的机关运行轨迹与簧片弱点。`),
    disarmLabel: formatBG3CheckOption('巧手', disarmDC, `使用盗贼工具卡死【${arch.name}】的传动核心将其解除。`),
    jumpLabel: formatBG3CheckOption(arch.jumpSkill || '特技', jumpEvadeDC, `看准间隙飞跃闪避【${arch.name}】的杀伤区。`),
    unlocksReward: buildRelicReward(1.1, `disarmed_${instanceId}`),
    lore: arch.lore,
  });
}

/* ============================================================================
 * 1. EXOTIC_COMPANIONS — 4 New Playable Exotic-Race Companions
 *    (Expands Recruitable Party Roster from 4 -> 8 Unique Companions!)
 * ========================================================================== */

const EXOTIC_COMPANION_SPECS = {
  velna_duskwhisper: {
    id: 'velna_duskwhisper',
    name: '维尔娜·暮语',
    nameEn: 'Velna Duskwhisper',
    raceId: 'elf',
    subraceId: 'drow',
    raceLabel: '卓尔精灵',
    classId: 'rogue',
    subclassId: 'thief',
    raceClass: '卓尔精灵 | 盗贼游荡者（Thief Rogue）',
    backgroundId: 'guild_smith_apprentice',
    level: 3,
    settlementId: 'settlement_myconid_grotto',
    landmarkId: 'settlement_myconid_grotto',
    landmarkSpot: '幽暗蕈人荧光洞窟孢子桥畔',
    worldPos: Object.freeze({ x: -72, y: 3.0, z: 228 }),
    yaw: -0.85,
    icon: ICON_KEYS.EYE,
    dialogueTag: '[卓尔]',
    extraDialogueTags: ['[卓尔]', '[卓尔精灵]', '[游荡者]', '[盗贼]'],
    baseAbilities: Object.freeze({ STR: 10, DEX: 16, CON: 13, INT: 13, WIS: 12, CHA: 12 }),
    signatureActions: Object.freeze([
      'drow_faerie_fire',
      'drow_darkness',
      'sneak_attack',
    ]),
    voxelMorph: Object.freeze({
      heightScale: 0.99,
      widthScale: 0.94,
      skinHex: 0x524c68,
      hairHex: 0xf1f5f9,
      eyeHex: 0xef4444,
      earType: 'drow_long',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'none',
    }),
    bio: '脱离幽暗地域贵族倾轧的卓尔盗贼，潜伏于荧光蕈人洞窟追查地表秘铸司流入地底的剧毒水银与硝石账单。',
    introScene:
      '幽蓝巨蕈伞盖洒下细碎的冷光孢子。一名银白长发束成利落高辫的卓尔精灵倒挂在石笋横梁下，指尖轻巧地转着两枚带倒钩的精钢撬锁针，脚边摊着一卷从走私贩身上顺来的灰蜡货单。',
    greeting:
      '“脚步太重了，地表人——连伞菌群落都在替你报信。别紧张，我要是想取你喉咙，早在你跨过第一丛夜光苔时就动手了。说说看，你也是顺着水银冷铁的腥味摸进来的？”',
    recruitmentOptions: Object.freeze([
      Object.freeze({
        id: 'opt_velna_sleight',
        skill: '巧手',
        dc: 13,
        label: formatBG3CheckOption('巧手', 13, '不动声色地用指尖弹回她刚顺走你腰囊的铜印筹码。'),
        successReply:
          '维尔娜猩红的眼眸微微眯起，随即发出一声低沉轻笑：“手法干净！难得在地表碰见手指不笨的同行。秘铸司在各个地宫布满了石像鬼踏板与暗锁，没我替你们拆机关，你们活不过三条甬道。算我入伙。”',
        failReply:
          '她把铜筹码抛还给你，指尖挽了个漂亮的剑花：“反应慢了半拍，幸好我今天心情不错。前面黑狱和走私洞的机关够你们喝一壶的，带上我，战利品我要优先挑锁匣里的奥术小玩意。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true,
      }),
      Object.freeze({
        id: 'opt_velna_drow_tag',
        skill: null,
        requiredDialogueTag: '[卓尔]',
        label: '[卓尔] 以幽暗地域无声手语示意：地表人的王冠阴谋正威胁地底商道。',
        reply:
          `维尔娜迅速回以${resolveTerm('city.saltlamp')}流亡者的平安手势，收起撬锁针跃下横梁：“同族的警告比行会火漆管用得多。走吧，让地表主祭们见识一下幽暗妖火与快手暗袭。”`,
        recruitsOnSuccess: true,
      }),
      Object.freeze({
        id: 'opt_velna_direct',
        skill: null,
        label: '“队伍正缺一位能识破踏板陷阱、敏捷连动两次快手的盗贼专家。”',
        reply:
          '维尔娜利落地扣紧暗影皮甲护腕：“爽快。只要别让我站在火把正底下当靶子，任何暗门与铁锁都拦不住我们。”',
        recruitsOnSuccess: true,
      }),
    ]),
    campReflections: Object.freeze({
      early: '“记住，看到地面石砖接缝比周围深半指，千万别踩——那是连着石像鬼喷火嘴的配重踏板。”',
      onEmergence: '“用活人躯壳灌注银汞……哪怕在幽暗地域的主母祭坛上，这种手笔也足够让人反胃。算算总账的时候到了。”',
    }),
  },

  balthazar_cinderscale: {
    id: 'balthazar_cinderscale',
    name: '巴萨扎尔·烬鳞',
    nameEn: 'Balthazar Cinderscale',
    raceId: 'dragonborn',
    subraceId: 'bronze_dragonborn',
    raceLabel: '青铜龙裔',
    classId: 'paladin',
    subclassId: 'oath_of_vengeance',
    raceClass: '青铜龙裔 | 复仇圣武士（Oath of Vengeance Paladin）',
    backgroundId: 'mercenary_veteran',
    level: 3,
    settlementId: 'dungeon_shattered_barrow',
    landmarkId: 'dungeon_shattered_barrow',
    landmarkSpot: '古战场断剑冢南阶残碑旁',
    worldPos: Object.freeze({ x: 38, y: 5.5, z: -198 }),
    yaw: 2.65,
    icon: ICON_KEYS.SHIELD,
    dialogueTag: '[龙裔]',
    extraDialogueTags: ['[龙裔]', '[青铜龙裔]', '[圣武士]', '[复仇之誓]'],
    baseAbilities: Object.freeze({ STR: 15, DEX: 10, CON: 14, INT: 10, WIS: 12, CHA: 15 }),
    signatureActions: Object.freeze([
      'divine_smite',
      'lay_on_hands',
      'dragon_breath_lightning',
      'vow_of_enmity',
    ]),
    voxelMorph: Object.freeze({
      heightScale: 1.08,
      widthScale: 1.10,
      skinHex: 0x9a6b32,
      hairHex: 0x785022,
      eyeHex: 0x38bdf8,
      earType: 'fin',
      hornType: 'dragon_crest',
      snoutType: 'dragonborn',
      beardType: 'none',
      auraType: 'none',
    }),
    bio: '身披焦痕青铜重铠的龙裔复仇圣武士，其氏族护卫商队遭伪印佣兵与银汞司祭伏击覆灭，遂在古战场断剑冢前立下血誓。',
    introScene:
      '古战场十一米巨剑残碑投下狭长阴影。身躯魁梧的青铜龙裔单膝跪在碎裂祭石前，齿缝间溢出细碎的湛蓝电弧，巨剑剑锷上缠绕着三枚沾血的同族铜鳞铭牌。',
    greeting:
      '“止步，旅人。断剑冢底下的残魂已被裂冠司祭的逆铭银钉惊扰。我乃烬鳞氏族的巴萨扎尔——凡佩戴伪造灰蜡印章之徒，皆在我的复仇誓言与雷霆吐息之下！”',
    recruitmentOptions: Object.freeze([
      Object.freeze({
        id: 'opt_balthazar_religion',
        skill: '宗教',
        dc: 13,
        label: formatBG3CheckOption('宗教', 13, '依古龙裔葬仪以拳击胸，诵出守誓者悼念战死血亲的雷霆祝祷。'),
        successReply:
          '巴萨扎尔胸甲震响，眼底雷光化作深沉敬意：“你通晓古龙裔的守誓礼……看来并非所有外族都忘了荣誉的分量。我的至圣斩与圣疗之手愿与你同行，直到将幕后主谋钉死在深渊祭坛上！”',
        failReply:
          '巴萨扎尔缓缓起身，重剑入鞘声如闷雷：“祝词虽生疏，但你眼里没有秘铸司走狗的怯懦。只要你也是去讨伐那群亵渎死者的司祭，烬鳞的重剑便为你开路。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true,
      }),
      Object.freeze({
        id: 'opt_balthazar_dragonborn_tag',
        skill: null,
        requiredDialogueTag: '[龙裔]',
        label: '[龙裔] 亮出颌下龙鳞，以龙语立誓共讨屠戮商队的伪印凶徒。',
        reply:
          '巴萨扎尔仰首吐出一缕炸响的青蓝电弧：“血脉同袍！有双龙并肩冲阵，再厚的玄武岩铁门也挡不住我们的雷霆与神圣斩击！”',
        recruitsOnSuccess: true,
      }),
      Object.freeze({
        id: 'opt_balthazar_direct',
        skill: null,
        label: '“我们正在追查伪印调令与逆铭棺钉的源头，正需要一面不可撼动的复仇重盾。”',
        reply:
          '巴萨扎尔握紧剑柄：“逆铭棺钉……那正是钉穿我弟弟胸膛的凶器！算我一个，任何邪祟休想越过我的盾牌半步。”',
        recruitsOnSuccess: true,
      }),
    ]),
    campReflections: Object.freeze({
      early: '“圣武士的慈悲只留给无辜者；对那些躲在高台后面放冷箭的恶徒，雷霆吐息与至圣斩便是最仁慈的审判。”',
      onEmergence: '“裂冠深渊圣堂！我鳞片下的雷电已在轰鸣——这一次，复仇之誓必将以主谋之血彻底偿清。”',
    }),
  },

  zeth_astralwind: {
    id: 'zeth_astralwind',
    name: '泽斯·星风',
    nameEn: 'Zeth Astralwind',
    raceId: 'githyanki',
    subraceId: null,
    raceLabel: resolveTerm('race.clifferry_folk'),
    classId: 'monk',
    subclassId: 'way_of_shadow',
    raceClass: `${resolveTerm('race.clifferry_folk')} | 暗影武僧（Way of Shadow Monk）`,
    backgroundId: 'monastery_scribe',
    level: 5,
    settlementId: 'settlement_starfall_observatory',
    landmarkId: 'settlement_starfall_observatory',
    landmarkSpot: '星陨高崖观星院黄铜浑天仪回廊',
    worldPos: Object.freeze({ x: 258, y: 11.5, z: -204 }),
    yaw: -2.1,
    icon: ICON_KEYS.MISTY,
    dialogueTag: `[${resolveTerm('race.clifferry_folk')}]`,
    extraDialogueTags: [`[${resolveTerm('race.clifferry_folk')}]`, '[崖渡武士]', '[武僧]', '[暗影宗]'],
    baseAbilities: Object.freeze({ STR: 12, DEX: 16, CON: 13, INT: 12, WIS: 15, CHA: 8 }),
    signatureActions: Object.freeze([
      'flurry_of_blows',
      'stunning_strike',
      'shadow_step',
      'gith_psionic_jump',
      'misty_step',
    ]),
    voxelMorph: Object.freeze({
      heightScale: 1.02,
      widthScale: 0.94,
      skinHex: 0x9aa864,
      hairHex: 0x1e293b,
      eyeHex: 0xfacc15,
      earType: 'elf_long',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'gith_psionic',
    }),
    bio: `自${resolveTerm('city.clifferry')}高崖修道院奉命追猎寄生篡位灵体的${resolveTerm('race.clifferry_folk')}暗影武僧，借星陨观星院的黄铜浑天仪锁定了裂冠深渊的空间扭曲。`,
    introScene:
      `高崖冷风吹得黄铜浑天仪环圈低鸣。额戴银质灵能冠冕的${resolveTerm('race.clifferry_folk')}武僧静立在观星台边缘阴影中，仅凭一根食指便稳住了失控飞旋的星盘指针，身影在日光与廊柱暗影间若隐若现。`,
    greeting:
      '“别碰那根赤纬铜环，物质位面的行者。这片河谷的星轨读数已被某种寄宿在死尸里的星界寄生灵体搅乱了——说出你的来意，否则我的震慑拳会先替你封住穴道。”',
    recruitmentOptions: Object.freeze([
      Object.freeze({
        id: 'opt_zeth_arcana',
        skill: '奥术',
        dc: 14,
        label: formatBG3CheckOption('奥术', 14, '指出浑天仪冬至食相刻度与裂冠深渊魔网漩涡的相位共振。'),
        successReply:
          '泽斯金黄的竖瞳闪过一抹锐芒：“以主物质位面凡人的学识而言，你的推演精准得令人意外。寄生灵体企图借冬至食相窃取凡世王权，这违背星界铁律。在肃清此患之前，我的暗影踏步与疾风连击归你调遣。”',
        failReply:
          '泽斯收回按在星盘上的手指，身形瞬间折跃至你身侧：“你的星象术语一塌糊涂，但你追查的方向与我的猎物重合。跟紧我的影子，别拖慢行军速度。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true,
      }),
      Object.freeze({
        id: 'opt_zeth_gith_tag',
        skill: null,
        requiredDialogueTag: `[${resolveTerm('race.clifferry_folk')}]`,
        label: `[${resolveTerm('race.clifferry_folk')}] 以${resolveTerm('city.clifferry')}灵能密语质询他的猎杀星图坐标。`,
        reply:
          '泽斯右手抚胸行以星界武士礼：“原来是同族战友！那头潜藏在深渊圣堂的星界窃壳者绝不能留到冬至，合我们二人之力，瞬息便可踏影斩首！”',
        recruitsOnSuccess: true,
      }),
      Object.freeze({
        id: 'opt_zeth_direct',
        skill: null,
        label: '“我们要攻破高崖与断桥重重的深渊要塞，需要能瞬移切入后排的暗影武僧。”',
        reply:
          '泽斯微微颔首，周身泛起淡青灵能涟漪：“高墙与断桥对暗影踏步而言形同虚设。指明敌方施法者的位置，一轮震慑拳足矣。”',
        recruitsOnSuccess: true,
      }),
    ]),
    campReflections: Object.freeze({
      early: '“凡人总喜欢沿着石梯一步步仰攻。用暗影踏步直接折跃到弓箭手背后，战斗往往在第一息就结束了。”',
      onEmergence: '“猎物终于浮出水面了。无论是篡位灵体还是破封泰坦，都将在星界气劲与疾风连击下灰飞烟灭。”',
    }),
  },

  aurora_oakheart: {
    id: 'aurora_oakheart',
    name: '奥萝拉·橡心',
    nameEn: 'Aurora Oakheart',
    raceId: 'half_elf',
    subraceId: 'wood_half_elf',
    raceLabel: '木半精灵',
    classId: 'druid',
    subclassId: 'circle_of_the_moon',
    raceClass: '木半精灵 | 月之结社德鲁伊（Circle of the Moon Druid）',
    backgroundId: 'wilderness_outlander',
    level: 3,
    settlementId: 'settlement_emerald_grove',
    landmarkId: 'settlement_emerald_grove',
    landmarkSpot: '翠林德鲁伊圣环古橡树石阶前',
    worldPos: Object.freeze({ x: 229, y: 6.5, z: 38 }),
    yaw: 1.15,
    icon: ICON_KEYS.HEAL,
    dialogueTag: '[木半精灵]',
    extraDialogueTags: ['[半精灵]', '[木半精灵]', '[德鲁伊]', '[月之结社]'],
    baseAbilities: Object.freeze({ STR: 10, DEX: 14, CON: 14, INT: 11, WIS: 16, CHA: 12 }),
    signatureActions: Object.freeze([
      'wild_shape_owlbear',
      'wild_shape_direwolf',
      'moonbeam',
      'spike_growth',
    ]),
    voxelMorph: Object.freeze({
      heightScale: 1.01,
      widthScale: 0.97,
      skinHex: 0xd4a37a,
      hairHex: 0x365314,
      eyeHex: 0x4ade80,
      earType: 'half_elf_pointed',
      hornType: 'none',
      snoutType: 'none',
      beardType: 'none',
      auraType: 'spore_glow',
    }),
    bio: '驻守翠林圣环的月之结社德鲁伊，能化身为重装枭熊撕裂敌阵，因上游暗渠渗出的水银炉灰毒害古橡树根系而决意出山。',
    introScene:
      '古橡树盘曲的树根间流淌着澄澈泉水。发间编入槲寄生与银橡叶的木半精灵德鲁伊俯身浸手入泉，翠绿眼眸映出水面浮起的一层极淡的铅灰油膜，身旁白桦法杖顶端泛着清冷月华。',
    greeting:
      '“森林的脉搏这几日跳得又急又苦，旅人。上游灰矮人熔炉与深渊暗渠排出的水银灰烬已经顺着地下水渗到了圣环边缘——你身上没有那种腐铁臭味，是来寻药还是来寻路的？”',
    recruitmentOptions: Object.freeze([
      Object.freeze({
        id: 'opt_aurora_medicine',
        skill: '医术',
        dc: 12,
        label: formatBG3CheckOption('医术', 12, '辨认出泉边枯萎苔藓上的银汞盐结晶，并递上净水木炭粉样本。'),
        successReply:
          '奥萝拉接过样本轻嗅，神色骤然凝重：“和我在死去河鹿胃里找到的毒盐一模一样！单靠圣环结界挡不住地脉深处的毒源。算我同行——无论是用荆棘丛生封死窄桥，还是化身枭熊撞碎他们的铁门，大自然讨债从不手软。”',
        failReply:
          '她用月光微芒净除指尖水渍，轻轻叹息：“即便不懂草木药理，也能看出河谷病得不轻。留在林子里坐以待毙不是月之结社的作风，让我和你一起去拔除污染源头吧。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true,
      }),
      Object.freeze({
        id: 'opt_aurora_perception',
        skill: '察觉',
        dc: 13,
        label: formatBG3CheckOption('察觉', 13, '留意到她披风肩扣内侧深深刻着三道枭熊利爪图腾。'),
        successReply:
          '奥萝拉唇角微扬，肩头浮现一缕银白月辉：“好眼力。月之结社从不只会念诵治愈祷文——等上了战场，你会看到一头成年枭熊把敌人拍下悬崖是什么光景。”',
        failReply:
          '她轻拍白桦法杖：“圣环需要耳目去外面查清真相。带上我吧，月光之柱与荆棘地形会让追兵寸步难行。”',
        recruitsOnSuccess: true,
        recruitsOnFail: true,
      }),
      Object.freeze({
        id: 'opt_aurora_direct',
        skill: null,
        label: '“队伍需要一位既能召降月光与荆棘控场、又能变身枭熊冲锋的德鲁伊同伴。”',
        reply:
          '奥萝拉拄杖起身，银橡叶随风轻响：“古橡树见证此约。待烧尽深渊里的水银毒炉，整片河谷的林木都会记住今日之盟。”',
        recruitsOnSuccess: true,
      }),
    ]),
    campReflections: Object.freeze({
      early: '“在狭窄吊桥或石阶口铺开《荆棘丛生》，再立一道《月光之柱》，敌人的冲锋自己就会变成筛子。”',
      onEmergence: '“深渊圣堂正在抽干整条山脉的生机。满月已升，是时候让篡位者尝尝荒野之怒了。”',
    }),
  },
};

/**
 * Builds a complete, BG3CombatEngine-ready playable character sheet for one of the 4 Exotic Companions,
 * enriched with racial traits, 3D `voxelMorph`, signature actions, and recruitment dialogue metadata.
 *
 * @param {string} id Companion ID (`velna_duskwhisper` | `balthazar_cinderscale` | `zeth_astralwind` | `aurora_oakheart`)
 * @param {object} [overrides] Optional level/position overrides
 * @returns {object|null}
 */
export function buildExoticCompanionUnit(id, overrides = {}) {
  const spec = EXOTIC_COMPANION_SPECS[id];
  if (!spec) return null;

  const targetLevel = Number(overrides.level ?? spec.level ?? 3);
  const pos = overrides.position || { ...spec.worldPos };

  const unit = buildExpandedClassCharacter({
    id: spec.id,
    name: spec.name,
    faction: overrides.faction || 'party',
    isPlayer: false,
    isCompanion: true,
    raceId: spec.raceId,
    subraceId: spec.subraceId,
    classId: spec.classId,
    subclassId: spec.subclassId,
    backgroundId: spec.backgroundId,
    level: targetLevel,
    baseAbilities: { ...spec.baseAbilities },
    extraSpells: [...spec.signatureActions],
    position: pos,
    portraitIcon: spec.icon,
    bio: spec.bio,
  });

  // Apply polymorphic racial & subrace modifiers, resistances, darkvision & 3D voxelMorph
  const raceDef = EXPANDED_PLAYABLE_RACES[spec.raceId];
  if (raceDef && typeof raceDef.applyToCharacter === 'function') {
    // Preserve computed abilities from buildExpandedClassCharacter while syncing subrace traits & innate actions
    const savedAbilities = { ...unit.abilities };
    raceDef.applyToCharacter(unit, spec.subraceId);
    unit.abilities = savedAbilities;
  }

  unit.subraceId = spec.subraceId;
  unit.raceName = spec.raceLabel;
  unit.yaw = Number(overrides.yaw ?? spec.yaw ?? 0);
  unit.settlementId = spec.settlementId;

  // Explicitly stamp 3D micro-voxel anatomical morph descriptor
  unit.voxelMorph = {
    ...(unit.voxelMorph || {}),
    ...spec.voxelMorph,
  };

  // Guarantee exact requested racial/class dialogue tags (e.g. [卓尔], [龙裔], [崖渡人])
  unit.dialogueTags = Array.from(
    new Set([
      ...(unit.dialogueTags || []),
      spec.dialogueTag,
      ...spec.extraDialogueTags,
    ])
  );

  // Guarantee every signature action & racial innate action is present in knownActions
  const mergedKnown = new Set([
    ...(unit.knownActions || []),
    ...spec.signatureActions,
  ]);
  unit.knownActions = Array.from(mergedKnown);

  // Ensure action definitions in RACIAL_INNATE_ACTIONS are accessible on the unit for HUD/combat lookup
  unit.innateActionDefs = {};
  for (const actId of spec.signatureActions) {
    if (RACIAL_INNATE_ACTIONS[actId]) {
      unit.innateActionDefs[actId] = RACIAL_INNATE_ACTIONS[actId];
    }
  }

  // Ensure Monk Ki & Druid Wild Shape & Paladin Lay on Hands charges are full and ready
  if (spec.classId === 'monk') {
    const ki = Math.max(4, targetLevel);
    unit.classResources.kiPoints = Math.max(unit.classResources.kiPoints || 0, ki);
    unit.classResources.maxKiPoints = Math.max(unit.classResources.maxKiPoints || 0, ki);
  } else if (spec.classId === 'druid') {
    unit.classResources.wildShapeCharges = Math.max(unit.classResources.wildShapeCharges || 0, 2);
    unit.classResources.maxWildShapeCharges = Math.max(unit.classResources.maxWildShapeCharges || 0, 2);
    // Ensure at least two 2nd-level spell slots for moonbeam & spike_growth
    unit.spellSlots[2] = Math.max(unit.spellSlots[2] || 0, 2);
    unit.maxSpellSlots[2] = Math.max(unit.maxSpellSlots[2] || 0, 2);
  } else if (spec.classId === 'paladin') {
    unit.classResources.layOnHandsPool = Math.max(unit.classResources.layOnHandsPool || 0, targetLevel * 5);
    unit.classResources.maxLayOnHandsPool = Math.max(unit.classResources.maxLayOnHandsPool || 0, targetLevel * 5);
    unit.classResources.draconicBreathCharges = 1;
  } else if (spec.classId === 'rogue') {
    unit.maxBonusActions = 2;
    unit.bonusAction = 2;
    unit.fastHandsTwoBonusActions = true;
  }

  // Attach recruitment dialogue metadata directly onto the unit descriptor for seamless inspection
  unit.recruitmentDialogue = {
    settlementId: spec.settlementId,
    worldPos: { ...spec.worldPos },
    introScene: spec.introScene,
    greeting: spec.greeting,
    options: spec.recruitmentOptions,
    campReflections: spec.campReflections,
  };

  // Optional helper to attach 3D racial head morph onto an articulated Three.js character rig
  unit.attachRacialMorphToRig = (rigThreeGroup, materials) =>
    applyRacial3DVoxelMorph(rigThreeGroup, unit.voxelMorph, { materials });

  return unit;
}

const _exoticCompanionsMap = {};
for (const [compId, spec] of Object.entries(EXOTIC_COMPANION_SPECS)) {
  _exoticCompanionsMap[compId] = Object.freeze({
    ...spec,
    buildUnit: (overrides = {}) => buildExoticCompanionUnit(compId, overrides),
  });
}

// Non-enumerable iterator so EXOTIC_COMPANIONS works both as an ID map (matching RECRUITABLE_COMPANIONS)
// and via `for (const c of EXOTIC_COMPANIONS)` / `Array.from(EXOTIC_COMPANIONS)`.
Object.defineProperty(_exoticCompanionsMap, Symbol.iterator, {
  enumerable: false,
  value: function* iterateExoticCompanions() {
    for (const entry of Object.values(this)) {
      yield entry;
    }
  },
});

export const EXOTIC_COMPANIONS = Object.freeze(_exoticCompanionsMap);
export const EXOTIC_COMPANION_LIST = Object.freeze(Object.values(_exoticCompanionsMap));

export const ALL_EIGHT_COMPANIONS = Object.freeze({
  ...RECRUITABLE_COMPANIONS,
  ..._exoticCompanionsMap,
});

/**
 * Evaluates a recruitment dialogue option (including D&D 5e `[技能（属性 DC）]` roll or `[种族]` tag check)
 * for any of the 4 Exotic Companions (or base companions).
 */
export function resolveExoticCompanionRecruitment(
  companionId,
  optionId,
  speakerUnit,
  { roller = new DiceRoller(), advantage = false, disadvantage = false } = {}
) {
  const comp = EXOTIC_COMPANIONS[companionId] || ALL_EIGHT_COMPANIONS[companionId];
  if (!comp) {
    return { ok: false, recruited: false, reason: `Unknown companion: ${companionId}` };
  }
  const opt =
    comp.recruitmentOptions.find((o) => o.id === optionId) ||
    comp.recruitmentOptions[0];

  if (opt.requiredDialogueTag) {
    const speakerTags = speakerUnit?.dialogueTags || [];
    const hasTag = speakerTags.includes(opt.requiredDialogueTag);
    if (!hasTag) {
      return {
        ok: false,
        recruited: false,
        requiredTag: opt.requiredDialogueTag,
        reply: `需要具备 ${opt.requiredDialogueTag} 血脉或身份标签方可触发此对话。`,
      };
    }
    return {
      ok: true,
      recruited: Boolean(opt.recruitsOnSuccess),
      checkResult: null,
      reply: opt.reply,
      companionUnit: buildExoticCompanionUnit(companionId) || comp.buildUnit?.(),
    };
  }

  if (opt.skill && opt.dc) {
    const actor = speakerUnit || { name: '旅人', level: 3, abilities: { STR: 12, DEX: 12, CON: 12, INT: 12, WIS: 12, CHA: 12 }, skillProficiencies: [] };
    const check = rollSkillCheck(actor, opt.skill, opt.dc, { roller, advantage, disadvantage });
    const recruited = check.success ? Boolean(opt.recruitsOnSuccess) : Boolean(opt.recruitsOnFail);
    return {
      ok: true,
      recruited,
      checkResult: check,
      reply: check.success ? opt.successReply : opt.failReply,
      companionUnit: recruited ? (buildExoticCompanionUnit(companionId) || comp.buildUnit?.()) : null,
    };
  }

  return {
    ok: true,
    recruited: Boolean(opt.recruitsOnSuccess),
    checkResult: null,
    reply: opt.reply || opt.successReply,
    companionUnit: opt.recruitsOnSuccess ? (buildExoticCompanionUnit(companionId) || comp.buildUnit?.()) : null,
  };
}

/* ============================================================================
 * 2. DUNGEON_PUZZLES_AND_MECHANISMS — 18 Interactive 3D Mechanisms
 *    Distributed 1-for-1 across all 18 Settlements, Strongholds & Dungeons!
 * ========================================================================== */

export const DUNGEON_PUZZLES_AND_MECHANISMS = Object.freeze([
  // --- A. Arcane Constellation Dial Pillars (符文石柱转盘 x 5) ---
  Object.freeze({
    id: 'mech_starfall_constellation_dial',
    type: MECHANISM_TYPES.CONSTELLATION_DIAL,
    categoryLabel: '符文石柱转盘',
    name: '星陨浑天赤纬符文转盘',
    settlementId: 'settlement_starfall_observatory',
    worldPos: Object.freeze({ x: 268.0, y: 11.5, z: -207.5 }),
    yaw: 0.0,
    icon: ICON_KEYS.SCROLL,
    initialDialIndex: 0,
    targetDialIndex: 1, // 冬至食相
    solveSkill: '奥术',
    solveDC: 13,
    checkLabel: formatBG3CheckOption('奥术', 13, '推算冬至食相星轨并旋转青石符文环。'),
    unlocksReward: { flag: 'unlocked_starfall_astrolabe_cache', itemId: 'itm_scroll_moonbeam', xp: 90 },
    lore: '刻有四象星辰凹槽的观星台母柱，唯有对准“冬至食相”刻度方可开启观星暗格。',
  }),
  Object.freeze({
    id: 'mech_abbey_bell_rune_dial',
    type: MECHANISM_TYPES.CONSTELLATION_DIAL,
    categoryLabel: '符文石柱转盘',
    name: '沉钟古环立石星象转盘',
    settlementId: 'anchor_sunken_abbey',
    worldPos: Object.freeze({ x: -168.0, y: 4.0, z: 136.0 }),
    yaw: 0.78,
    icon: ICON_KEYS.SCROLL,
    initialDialIndex: 3,
    targetDialIndex: 2, // 沉钟座
    solveSkill: '宗教',
    solveDC: 13,
    checkLabel: formatBG3CheckOption('宗教', 13, '依沉钟修道院晚祷钟序拨正苔石符文环。'),
    unlocksReward: { flag: 'unlocked_abbey_crypt_seal', exhibitHint: 'exhibit_abbey_ledger', xp: 85 },
    lore: '半淹在沼泽浅水中的青苔符文石柱，转至“沉钟座”时地宫排水暗门随之松动。',
  }),
  Object.freeze({
    id: 'mech_barrow_eclipse_dial',
    type: MECHANISM_TYPES.CONSTELLATION_DIAL,
    categoryLabel: '符文石柱转盘',
    name: '断剑冢魂纹石柱转盘',
    settlementId: 'dungeon_shattered_barrow',
    worldPos: Object.freeze({ x: 35.0, y: 3.5, z: -208.5 }),
    yaw: 3.14,
    icon: ICON_KEYS.SCROLL,
    initialDialIndex: 1,
    targetDialIndex: 0, // 裂冠座
    solveSkill: '宗教',
    solveDC: 13,
    checkLabel: formatBG3CheckOption('宗教', 13, '对照巨剑剑脊魂纹将石环拨向“裂冠座”。'),
    unlocksReward: { flag: 'unlocked_barrow_knight_reliquary', itemId: 'itm_ancient_blade_rubbing', xp: 95 },
    lore: '立于十一米巨剑北侧的镇魂石柱，环身镶嵌幽蓝陨铁星纹。',
  }),
  Object.freeze({
    id: 'mech_grove_moonphase_dial',
    type: MECHANISM_TYPES.CONSTELLATION_DIAL,
    categoryLabel: '符文石柱转盘',
    name: '翠林圣环月相符文转盘',
    settlementId: 'settlement_emerald_grove',
    worldPos: Object.freeze({ x: 237.5, y: 6.5, z: 32.5 }),
    yaw: -0.52,
    icon: ICON_KEYS.HEAL,
    initialDialIndex: 2,
    targetDialIndex: 1, // 冬至食相 / 满月
    solveSkill: '奥术',
    solveDC: 12,
    checkLabel: formatBG3CheckOption('奥术', 12, '顺应林间月华流向校准橡叶星象石环。'),
    unlocksReward: { flag: 'unlocked_grove_spring_blessing', buffCondition: 'guided_advantage', xp: 75 },
    lore: '缠满常春藤的德鲁伊白石转盘，校准后会引来清冽月泉净化周边毒雾。',
  }),
  Object.freeze({
    id: 'mech_abyss_crown_seal_dial',
    type: MECHANISM_TYPES.CONSTELLATION_DIAL,
    categoryLabel: '符文石柱转盘',
    name: '裂冠深渊逆铭封印转盘',
    settlementId: 'anchor_abyss_cathedral',
    worldPos: Object.freeze({ x: -24.0, y: 12.5, z: -326.0 }),
    yaw: 0.0,
    icon: ICON_KEYS.SKULL,
    initialDialIndex: 1,
    targetDialIndex: 3, // 冷铁砧座（正铭复位）
    solveSkill: '奥术',
    solveDC: 15,
    checkLabel: formatBG3CheckOption('奥术', 15, '逆转司祭篡改的星轨，将镇魂石环锁回“冷铁砧座”。'),
    unlocksReward: { flag: 'weakened_abyss_altar_ward', xp: 140 },
    lore: '深渊圣堂主祭坛前的黑曜石符文母柱，复位后可削弱终局仪式的护盾结界。',
  }),

  // --- B. Cracked Masonry Secret Walls (可轰塌裂隙暗墙 x 5) ---
  Object.freeze({
    id: 'mech_copperanvil_slag_wall',
    type: MECHANISM_TYPES.CRACKED_SECRET_WALL,
    categoryLabel: '可轰塌裂隙暗墙',
    name: '铜砧旧矿脉封砖裂隙暗墙',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: Object.freeze({ x: -226.0, y: 13.0, z: -201.0 }),
    yaw: 1.57,
    icon: ICON_KEYS.SHOVE,
    athleticsDC: 14,
    shatterSpells: WALL_SHATTER_SPELLS,
    maxHp: 22,
    checkLabel: formatBG3CheckOption('运动', 14, '用肩膀与铁撬棍猛击松动的承重楔石轰塌暗墙。'),
    unlocksReward: { flag: 'breached_copperanvil_mithril_vein', mithrilOre: 2, xp: 85 },
    lore: `矮人矿城底层一道被匆忙砌死的砂浆薄墙，缝隙间透出${resolveTerm('material.veinsilver')}矿脉的冷光，可用粉碎音波、雷鸣波、火球术或蛮力撞毁。`,
  }),
  Object.freeze({
    id: 'mech_blackwake_smuggler_wall',
    type: MECHANISM_TYPES.CRACKED_SECRET_WALL,
    categoryLabel: '可轰塌裂隙暗墙',
    name: '黑帆水洞秘库夹层裂隙暗墙',
    settlementId: 'dungeon_blackwake_cove',
    worldPos: Object.freeze({ x: -286.0, y: 6.5, z: 152.0 }),
    yaw: 0.0,
    icon: ICON_KEYS.FIREBALL,
    athleticsDC: 14,
    shatterSpells: WALL_SHATTER_SPELLS,
    maxHp: 20,
    checkLabel: formatBG3CheckOption('运动', 14, '踹碎受潮酥裂的石灰岩封墙打通走私夹层。'),
    unlocksReward: { flag: 'breached_blackwake_hidden_ledger', gold: 95, xp: 90 },
    lore: '海盗秘库后壁一道布满盐蚀裂纹的石墙，轰塌后露出私运军银的暗账密龛。',
  }),
  Object.freeze({
    id: 'mech_frostridge_ice_masonry_wall',
    type: MECHANISM_TYPES.CRACKED_SECRET_WALL,
    categoryLabel: '可轰塌裂隙暗墙',
    name: '霜脊冰封古哨所裂隙暗墙',
    settlementId: 'dungeon_frostridge_crag',
    worldPos: Object.freeze({ x: 181.5, y: 10.5, z: -295.0 }),
    yaw: 0.35,
    icon: ICON_KEYS.FIREBALL,
    athleticsDC: 14,
    shatterSpells: WALL_SHATTER_SPELLS,
    maxHp: 24,
    checkLabel: formatBG3CheckOption('运动', 14, '砸碎冻裂的花岗岩砌块与冰壳开辟捷径。'),
    unlocksReward: { flag: 'breached_frostridge_warden_cache', itemId: 'itm_frost_ward_cloak', xp: 95 },
    lore: '巨魔冰窟深处被寒冰与碎石封死的旧巡林卫军械窖口，对火焰与音波震荡极为脆弱。',
  }),
  Object.freeze({
    id: 'mech_myconid_spore_fissure_wall',
    type: MECHANISM_TYPES.CRACKED_SECRET_WALL,
    categoryLabel: '可轰塌裂隙暗墙',
    name: '幽暗蕈窟硝石暗道裂隙墙',
    settlementId: 'settlement_myconid_grotto',
    worldPos: Object.freeze({ x: -79.0, y: 3.0, z: 239.0 }),
    yaw: -0.65,
    icon: ICON_KEYS.SHOVE,
    athleticsDC: 14,
    shatterSpells: WALL_SHATTER_SPELLS,
    maxHp: 18,
    checkLabel: formatBG3CheckOption('运动', 14, '撬动被菌丝撑裂的岩砖轰开暗渠密道。'),
    unlocksReward: { flag: 'breached_myconid_smuggler_tunnel', xp: 80 },
    lore: '被粗壮荧光菌根挤出蛛网裂痕的旧矿道封墙，撞塌后直通地下暗河渡口。',
  }),
  Object.freeze({
    id: 'mech_crowncrag_crypt_wall',
    type: MECHANISM_TYPES.CRACKED_SECRET_WALL,
    categoryLabel: '可轰塌裂隙暗墙',
    name: '鸦冠礼拜堂地窖封门暗墙',
    settlementId: 'anchor_high_town',
    worldPos: Object.freeze({ x: 182.0, y: 8.0, z: -108.0 }),
    yaw: 1.57,
    icon: ICON_KEYS.SHOVE,
    athleticsDC: 14,
    shatterSpells: WALL_SHATTER_SPELLS,
    maxHp: 22,
    checkLabel: formatBG3CheckOption('运动', 14, '猛撞空心砖墙破入礼拜堂封存骨灰龛。'),
    unlocksReward: { flag: 'breached_crowncrag_chapel_vault', gold: 75, xp: 85 },
    lore: '晨曦哥特礼拜堂侧廊新砌不久的灰砖假墙，砂浆尚未彻底干透。',
  }),

  // --- C. Pressure-Plate Gargoyle Traps (重力踏板与石像鬼机关 x 4) ---
  Object.freeze({
    id: 'mech_gaol_coldflame_gargoyle',
    type: MECHANISM_TYPES.GARGOYLE_PRESSURE_TRAP,
    categoryLabel: '重力踏板与石像鬼机关',
    name: '黑狱冷焰石像鬼踏板机关',
    settlementId: 'dungeon_inquisitor_gaol',
    worldPos: Object.freeze({ x: 255.0, y: 8.5, z: 196.0 }),
    yaw: 0.0,
    icon: ICON_KEYS.SKULL,
    spotDC: 13,
    disarmDC: 13,
    saveDC: 13,
    triggerRadiusM: 1.75,
    damageDice: '2d6',
    damageType: 'Cold',
    spotLabel: formatBG3CheckOption('察觉', 13, '识破中庭青石板下暗藏的配重铜簧与石像鬼喷口。'),
    disarmLabel: formatBG3CheckOption('巧手', 13, '将铁楔塞入重力踏板缝隙并剪断石像鬼燧发引线。'),
    unlocksReward: { xp: 80 },
    lore: '审判庭黑狱过道中央的阴险机关，踩中踏板会触发石像鬼口中喷涌的刺骨幽紫冷焰。',
  }),
  Object.freeze({
    id: 'mech_foundry_slag_gargoyle',
    type: MECHANISM_TYPES.GARGOYLE_PRESSURE_TRAP,
    categoryLabel: '重力踏板与石像鬼机关',
    name: '灰矮人熔炉喷火石像鬼踏板',
    settlementId: 'dungeon_duergar_foundry',
    worldPos: Object.freeze({ x: -165.0, y: 7.5, z: -244.0 }),
    yaw: 3.14,
    icon: ICON_KEYS.FIREBALL,
    spotDC: 13,
    disarmDC: 13,
    saveDC: 13,
    triggerRadiusM: 1.8,
    damageDice: '2d6',
    damageType: 'Fire',
    spotLabel: formatBG3CheckOption('察觉', 13, '察觉玄武岩地砖边缘的焦黑油渍与铸铁恶魔喷嘴。'),
    disarmLabel: formatBG3CheckOption('巧手', 13, '卸下黄铜导油阀芯令喷火石像鬼彻底哑火。'),
    unlocksReward: { xp: 85 },
    lore: '连接高压熔渣油管的灰矮人铸铁石像鬼，专用于焚烧擅闯主锻台的入侵者。',
  }),
  Object.freeze({
    id: 'mech_goblin_oil_gargoyle',
    type: MECHANISM_TYPES.GARGOYLE_PRESSURE_TRAP,
    categoryLabel: '重力踏板与石像鬼机关',
    name: '断桥地精改装火油踏板机关',
    settlementId: 'anchor_goblin_watch',
    worldPos: Object.freeze({ x: -114.0, y: 2.0, z: -90.0 }),
    yaw: 0.45,
    icon: ICON_KEYS.FIREBALL,
    spotDC: 13,
    disarmDC: 13,
    saveDC: 12,
    triggerRadiusM: 1.75,
    damageDice: '2d6',
    damageType: 'Fire',
    spotLabel: formatBG3CheckOption('察觉', 13, '发现松动木板下捆着生锈铁丝与残破石像鬼火油罐。'),
    disarmLabel: formatBG3CheckOption('巧手', 13, '轻轻挑断绊索并取走地精火油瓶。'),
    unlocksReward: { itemId: 'itm_alchemist_fire', xp: 70 },
    lore: '地精工兵拆下古桥石像鬼残首拼凑出的火油喷射陷阱，粗糙却颇具杀伤力。',
  }),
  Object.freeze({
    id: 'mech_goldensheaf_granary_trap',
    type: MECHANISM_TYPES.GARGOYLE_PRESSURE_TRAP,
    categoryLabel: '重力踏板与石像鬼机关',
    name: '金穗磨坊旧税窖防盗石像鬼',
    settlementId: 'settlement_goldensheaf_hamlet',
    worldPos: Object.freeze({ x: 98.0, y: 7.591, z: 182.0 }),
    yaw: -1.57,
    icon: ICON_KEYS.LIGHTNING,
    spotDC: 13,
    disarmDC: 13,
    saveDC: 13,
    triggerRadiusM: 1.65,
    damageDice: '2d6',
    damageType: 'Poison',
    spotLabel: formatBG3CheckOption('察觉', 13, '看出粮窖门槛石板微微翘起，墙角兽首含着淬毒吹箭管。'),
    disarmLabel: formatBG3CheckOption('巧手', 13, '卡死踏板簧片并安全退出毒针匣。'),
    unlocksReward: { gold: 45, xp: 70 },
    lore: '旧领主在金穗村征收重税年代留下的藏银窖防盗机关，至今仍保持上弦状态。',
  }),

  // --- D. Winch Drawbridges & Floodgates (绞盘吊桥与泄洪铁闸 x 4) ---
  Object.freeze({
    id: 'mech_ironthorn_gate_winch',
    type: MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE,
    categoryLabel: '绞盘吊桥与泄洪铁闸',
    name: '铁荆棘税关吊桥与铁闸总绞盘',
    settlementId: 'dungeon_ironthorn_tollgate',
    worldPos: Object.freeze({ x: 78.1, y: 10.5, z: -133.9 }),
    yaw: 0.0,
    icon: ICON_KEYS.SHIELD,
    subKind: 'drawbridge',
    athleticsDC: 13,
    initialState: 'closed',
    checkLabel: formatBG3CheckOption('运动', 13, '扳开止逆铁棘轮，摇动重链绞盘升起精铁闸门并锁死吊桥。'),
    bridgedFloorSpan: Object.freeze({ minX: 71.75, maxX: 78.25, minZ: -133.75, maxZ: -126.25, y: 7.0 }),
    unlocksReward: { flag: 'opened_ironthorn_tollgate_passage', xp: 90 },
    lore: '安装在杀人孔栈道东端的双鼓重铁绞盘，控制着下方吊桥锁链与尖刺精铁闸门。',
  }),
  Object.freeze({
    id: 'mech_mill_gorge_sluice_gate',
    type: MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE,
    categoryLabel: '绞盘吊桥与泄洪铁闸',
    name: '碎石水车峡谷上游泄洪铁闸',
    settlementId: 'anchor_mill_gorge',
    worldPos: Object.freeze({ x: -9.8, y: 8.5, z: -10.5 }),
    yaw: 0.4,
    icon: ICON_KEYS.SHIELD,
    subKind: 'floodgate',
    athleticsDC: 13,
    initialState: 'closed',
    checkLabel: formatBG3CheckOption('运动', 13, '全力绞起卡死的橡木水轮泄洪铁闸，排空浅滩积水露出暗渠证物。'),
    bridgedFloorSpan: Object.freeze({ minX: -12.0, maxX: -7.5, minZ: -12.0, maxZ: -9.0, y: 6.0 }),
    unlocksReward: { flag: 'drained_mill_gorge_sluice', exhibitHint: 'exhibit_quicksilver_slag', xp: 75 },
    lore: '碎石驿铁匠水车旁锈蚀咬合的泄洪铸铁闸门，拉起后可令水车重新运转并露出水底炉渣。',
  }),
  Object.freeze({
    id: 'mech_greyhaven_harbor_lock',
    type: MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE,
    categoryLabel: '绞盘吊桥与泄洪铁闸',
    name: '灰港河湾船闸活动栈桥绞盘',
    settlementId: 'settlement_greyhaven_port',
    worldPos: Object.freeze({ x: -241.0, y: 6.045, z: 47.0 }),
    yaw: 1.57,
    icon: ICON_KEYS.BOOT,
    subKind: 'drawbridge',
    athleticsDC: 12,
    initialState: 'closed',
    checkLabel: formatBG3CheckOption('运动', 12, '摇转河港包铁绞盘放下跨渠登船活动跳板。'),
    bridgedFloorSpan: Object.freeze({ minX: -243.5, maxX: -238.5, minZ: 45.5, maxZ: 49.5, y: 3.5 }),
    unlocksReward: { flag: 'lowered_greyhaven_cargo_span', xp: 70 },
    lore: '灰港税关码头用于连通内河泊位与东侧货栈的铁链平衡吊桥。',
  }),
  Object.freeze({
    id: 'mech_silverwatch_portcullis_winch',
    type: MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE,
    categoryLabel: '绞盘吊桥与泄洪铁闸',
    name: '白银守望军塞正门吊桥铁闸绞盘',
    settlementId: 'anchor_faction_keep',
    worldPos: Object.freeze({ x: 152.0, y: 8.5, z: 120.0 }),
    yaw: 3.14,
    icon: ICON_KEYS.SHIELD,
    subKind: 'floodgate',
    athleticsDC: 14,
    initialState: 'closed',
    checkLabel: formatBG3CheckOption('运动', 14, '推动配重铁轮拉起军塞双层护城精铁闸门。'),
    bridgedFloorSpan: Object.freeze({ minX: 149.0, maxX: 155.0, minZ: 117.5, maxZ: 122.5, y: 8.0 }),
    unlocksReward: { flag: 'opened_silverwatch_main_portcullis', xp: 95 },
    lore: '白银守望骑士团军塞瓮城内的重型棘轮绞盘，由精钢链条牵引千斤城门铁闸。',
  }),
]);

export const DUNGEON_PUZZLES_BY_ID = Object.freeze(
  DUNGEON_PUZZLES_AND_MECHANISMS.reduce((acc, mech) => {
    acc[mech.id] = mech;
    return acc;
  }, {})
);

/* ============================================================================
 * 3. Cached BufferGeometry 3D Micro-Voxel Builder (`buildMechanism3DMesh`)
 *    Supports all 18 Open-World Mechanisms + All Deepwell Labyrinth Traps!
 * ========================================================================== */

const MECHANISM_GEOMETRY_CACHE = new Map();
let _cacheHits = 0;
let _cacheMisses = 0;
let _sharedFallbackMaterials = null;

function getSharedMechanismMaterials(materials) {
  if (materials && (materials.pbrMaterial || materials.solidMaterial)) {
    return {
      pbrMaterial: materials.pbrMaterial || materials.solidMaterial,
      emissiveMaterial: materials.emissiveMaterial || createVoxelEmissiveMaterial(),
    };
  }
  if (!_sharedFallbackMaterials) {
    _sharedFallbackMaterials = {
      pbrMaterial: createVoxelPBRMaterial(),
      emissiveMaterial: createVoxelEmissiveMaterial(),
    };
  }
  return _sharedFallbackMaterials;
}

function getOrBuildCachedPartGeometry(cacheKey, buildVolumeFn) {
  if (MECHANISM_GEOMETRY_CACHE.has(cacheKey)) {
    _cacheHits++;
    return MECHANISM_GEOMETRY_CACHE.get(cacheKey);
  }
  _cacheMisses++;
  const { volume, voxelSize = MECHANISM_VOXEL_SIZE, originOffset } = buildVolumeFn();
  const built = buildGreedyVoxelGeometry(volume, voxelSize, originOffset);
  const entry = Object.freeze({
    cacheKey,
    solidGeometry: built.geometry,
    emissiveGeometry: built.emissiveGeometry || null,
    hasEmissive: built.hasEmissive,
    stats: built.stats,
  });
  MECHANISM_GEOMETRY_CACHE.set(cacheKey, entry);
  return entry;
}

function createPartGroupFromCachedEntry(partName, cachedEntry, normMats) {
  const partGroup = new THREE.Group();
  partGroup.name = partName;
  if (cachedEntry.solidGeometry && (!cachedEntry.stats || cachedEntry.stats.solidQuads > 0)) {
    const solidMesh = new THREE.Mesh(cachedEntry.solidGeometry, normMats.pbrMaterial);
    solidMesh.name = `${partName}_solid`;
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    partGroup.add(solidMesh);
  }

  if (cachedEntry.emissiveGeometry) {
    const emMesh = new THREE.Mesh(cachedEntry.emissiveGeometry, normMats.emissiveMaterial);
    emMesh.name = `${partName}_emissive`;
    emMesh.castShadow = false;
    emMesh.receiveShadow = false;
    partGroup.add(emMesh);
  }
  partGroup.userData.voxelStats = cachedEntry.stats;
  partGroup.userData.geometryCacheKey = cachedEntry.cacheKey;
  return partGroup;
}

export function getMechanismGeometryCacheStats() {
  return {
    cachedPartKeys: Array.from(MECHANISM_GEOMETRY_CACHE.keys()),
    cachedPartCount: MECHANISM_GEOMETRY_CACHE.size,
    cacheHits: _cacheHits,
    cacheMisses: _cacheMisses,
  };
}

const GAUNTLET_DAMAGE_TRAP_SET = new Set([
  MECHANISM_TYPES.GARGOYLE_PRESSURE_TRAP,
  MECHANISM_TYPES.PENDULUM_GUILLOTINE_AXE,
  MECHANISM_TYPES.SPIKE_FLIP_SLAB,
  MECHANISM_TYPES.DRAGON_MAW_FLAME_RELIEF,
  MECHANISM_TYPES.PRESSURE_POISON_DART_WALL,
  MECHANISM_TYPES.ARCANE_LASER_BARRIER,
  MECHANISM_TYPES.COLLAPSING_FALSE_BRICK_PITFALL,
  MECHANISM_TYPES.NECROTIC_SOUL_SIPHON_TOTEM_PILLAR,
  MECHANISM_TYPES.MAGMA_GEYSER_PRESSURE_VALVE,
]);

export function isTrapMechanismType(type) {
  return GAUNTLET_DAMAGE_TRAP_SET.has(type);
}

/**
 * Builds (or instantiates from cached THREE.BufferGeometry) an interactive,
 * multi-part 3D micro-voxel mesh group for any of the 18 open-world mechanisms
 * OR any Deepwell Labyrinth gauntlet trap / refraction prism / anti-crystal gate.
 *
 * @param {object|string} mechOrId Mechanism object or its ID
 * @param {object} [materials] Shared `{ pbrMaterial, emissiveMaterial }`
 * @returns {THREE.Group}
 */
export function buildMechanism3DMesh(mechOrId, materials = null) {
  const mech = typeof mechOrId === 'string' ? DUNGEON_PUZZLES_BY_ID[mechOrId] : mechOrId;
  if (!mech) {
    throw new Error(`[buildMechanism3DMesh] Unknown mechanism: ${String(mechOrId)}`);
  }

  const normMats = getSharedMechanismMaterials(materials);
  const vs = MECHANISM_VOXEL_SIZE;
  const root = new THREE.Group();
  root.name = mech.id || `mech_${mech.type}`;

  if (mech.worldPos) {
    root.position.set(
      Number(mech.worldPos.x) || 0,
      Number(mech.worldPos.y) || 0,
      Number(mech.worldPos.z) || 0
    );
  }
  root.rotation.y = Number(mech.yaw) || 0;

  if (mech.type === MECHANISM_TYPES.CONSTELLATION_DIAL) {
    // Ground-flush Rune Rotating Obelisk (minY = 0.000m, continuous internal axle & bronze bearing collars)
    const baseEntry = getOrBuildCachedPartGeometry('constellation_dial_pedestal_v2', () => {
      const vol = new MicroVoxelVolume(18, 31, 18);
      // Stepped stone foundation plinth flush at y = 0
      vol.box(2, 0, 2, 15, 2, 15, 0x44403c, MAT_MATTE);
      vol.cylinder(9, 9, 0, 5, 7.6, 6.4, 0x57534e, MAT_MATTE);
      vol.cylinder(9, 9, 4, 5, 6.8, 6.8, 0xb8863b, MAT_METAL);
      vol.cylinder(9, 9, 5, 10, 5.4, 4.9, 0x6e6a63, MAT_MATTE);
      // Continuous central stone spindle through rotating ring zone (zero floating gap!)
      vol.cylinder(9, 9, 10, 21, 3.6, 3.6, 0x3f3b37, MAT_MATTE);
      // Upper obelisk capital, bronze cradle & celestial rune finial
      vol.cylinder(9, 9, 21, 26, 4.9, 5.8, 0x78716c, MAT_MATTE);
      vol.cone(9, 9, 25, 28, 5.4, 2.2, 0xb8863b, MAT_METAL);
      vol.box(8, 8, 13, 9, 10, 15, 0xd4a843, MAT_METAL);
      vol.sphere(9, 28.5, 9, 1.9, 0x38bdf8, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -9 * vs, y: 0, z: -9 * vs } };
    });

    const ringEntry = getOrBuildCachedPartGeometry('constellation_dial_ring_v2', () => {
      const vol = new MicroVoxelVolume(16, 10, 16);
      vol.cylinder(8, 8, 0, 9, 5.8, 5.8, 0x44403c, MAT_MATTE);
      vol.cylinder(8, 8, 0, 1, 6.3, 6.3, 0xb8863b, MAT_METAL);
      vol.cylinder(8, 8, 8, 9, 6.3, 6.3, 0xb8863b, MAT_METAL);
      // 8 bronze gear teeth around rotating rune drum
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const gx = Math.round(8 + Math.cos(ang) * 6.2);
        const gz = Math.round(8 + Math.sin(ang) * 6.2);
        vol.box(gx, 1, gz, gx, 8, gz, 0xd4a843, MAT_METAL);
      }
      vol.box(7, 3, 13, 8, 6, 14, 0x38bdf8, MAT_EMISSIVE);
      vol.box(13, 3, 7, 14, 6, 8, 0xa855f7, MAT_EMISSIVE);
      vol.box(7, 3, 1, 8, 6, 2, 0xfbbf24, MAT_EMISSIVE);
      vol.box(1, 3, 7, 2, 6, 8, 0x34d399, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -8 * vs, y: 0, z: -8 * vs } };
    });

    const pedestal = createPartGroupFromCachedEntry('dial_pedestal', baseEntry, normMats);
    const dialRing = createPartGroupFromCachedEntry('dial_ring', ringEntry, normMats);
    dialRing.position.y = 11 * vs;
    const initIdx = Number(mech.initialDialIndex ?? 0) & 3;
    dialRing.rotation.y = -initIdx * (Math.PI * 0.5);
    root.add(pedestal, dialRing);
    root.userData.dialRing = dialRing;
  } else if (mech.type === MECHANISM_TYPES.CRACKED_SECRET_WALL) {
    const intactEntry = getOrBuildCachedPartGeometry('cracked_wall_intact_v1', () => {
      const vol = new MicroVoxelVolume(32, 32, 10);
      vol.box(0, 0, 2, 31, 31, 7, (x, y, z) => {
        const bx = (x + ((y >> 2) & 1) * 3) >> 2;
        return ((bx + (y >> 2) + z) & 1) === 0 ? 0x6b665f : 0x57534e;
      }, MAT_MATTE);
      vol.box(0, 0, 1, 3, 31, 8, 0x44403c, MAT_MATTE);
      vol.box(28, 0, 1, 31, 31, 8, 0x44403c, MAT_MATTE);
      for (let i = 4; i <= 26; i++) {
        const cx = Math.min(27, Math.max(4, 9 + Math.round(Math.sin(i * 0.35) * 4) + ((i - 4) >> 1)));
        vol.set(cx, i, 2, 0);
        vol.set(cx, i, 7, 0);
        if (i % 3 === 0) {
          vol.set(cx, i, 4, 0xf59e0b, MAT_EMISSIVE);
          vol.set(cx, i, 5, 0xf59e0b, MAT_EMISSIVE);
        }
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -16 * vs, y: 0, z: -5 * vs } };
    });

    const rubbleEntry = getOrBuildCachedPartGeometry('cracked_wall_rubble_v1', () => {
      const vol = new MicroVoxelVolume(32, 14, 14);
      vol.box(0, 0, 3, 4, 12, 10, 0x44403c, MAT_MATTE);
      vol.box(27, 0, 3, 31, 10, 10, 0x44403c, MAT_MATTE);
      vol.box(5, 0, 2, 10, 3, 11, 0x6b665f, MAT_MATTE);
      vol.box(21, 0, 3, 26, 4, 11, 0x57534e, MAT_MATTE);
      vol.box(12, 0, 1, 18, 2, 5, 0x6b665f, MAT_MATTE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -16 * vs, y: 0, z: -7 * vs } };
    });

    const intactWall = createPartGroupFromCachedEntry('intact_wall', intactEntry, normMats);
    const rubblePile = createPartGroupFromCachedEntry('shattered_rubble', rubbleEntry, normMats);
    rubblePile.visible = false;
    root.add(intactWall, rubblePile);
    root.userData.intactWall = intactWall;
    root.userData.rubblePile = rubblePile;
  } else if (mech.type === MECHANISM_TYPES.GARGOYLE_PRESSURE_TRAP) {
    // Ground-flush stone collar + interlocking 8-tooth Bronze Gear Pressure Plate (zero floor sink when depressed!)
    const collarEntry = getOrBuildCachedPartGeometry('gargoyle_gear_plate_collar_v2', () => {
      const vol = new MicroVoxelVolume(18, 3, 18);
      vol.box(0, 0, 0, 17, 1, 17, 0x3b3834, MAT_MATTE);
      vol.carve(2, 1, 2, 15, 2, 15);
      vol.set(1, 1, 1, 0xb8863b, MAT_METAL);
      vol.set(16, 1, 1, 0xb8863b, MAT_METAL);
      vol.set(1, 1, 16, 0xb8863b, MAT_METAL);
      vol.set(16, 1, 16, 0xb8863b, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -9 * vs, y: 0, z: -4 * vs } };
    });

    const gearPlateEntry = getOrBuildCachedPartGeometry('gargoyle_bronze_gear_plate_v2', () => {
      const vol = new MicroVoxelVolume(14, 2, 14);
      vol.cylinder(7, 7, 0, 1, 5.4, 5.4, 0x9a6b32, MAT_METAL);
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const tx = Math.round(7 + Math.cos(ang) * 5.8);
        const tz = Math.round(7 + Math.sin(ang) * 5.8);
        vol.box(Math.max(0, tx - 1), 0, Math.max(0, tz - 1), Math.min(13, tx), 1, Math.min(13, tz), 0xd4a843, MAT_METAL);
      }
      vol.cylinder(7, 7, 1, 1, 2.2, 2.2, 0x44403c, MAT_MATTE);
      vol.set(7, 1, 7, 0xff5917, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -7 * vs, y: 0, z: -2 * vs } };
    });

    const gargoyleEntry = getOrBuildCachedPartGeometry('gargoyle_turret_head_v2', () => {
      const vol = new MicroVoxelVolume(16, 24, 16);
      vol.box(2, 0, 1, 13, 2, 12, 0x3b3834, MAT_MATTE);
      vol.box(3, 2, 2, 12, 12, 11, 0x4b4844, MAT_MATTE);
      vol.box(4, 12, 3, 11, 20, 12, 0x5c5852, MAT_MATTE);
      vol.line(4, 19, 6, 1, 23, 2, 0.9, 0x494f5c, MAT_METAL);
      vol.line(11, 19, 6, 14, 23, 2, 0.9, 0x494f5c, MAT_METAL);
      vol.box(5, 13, 12, 10, 16, 14, 0x3a3f4b, MAT_METAL);
      vol.set(6, 18, 12, 0xff4500, MAT_EMISSIVE);
      vol.set(9, 18, 12, 0xff4500, MAT_EMISSIVE);
      vol.box(7, 14, 13, 8, 15, 14, 0xff7b1f, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -8 * vs, y: 0, z: -16 * vs } };
    });

    const plateCollar = createPartGroupFromCachedEntry('plate_collar', collarEntry, normMats);
    const pressurePlate = createPartGroupFromCachedEntry('pressure_plate', gearPlateEntry, normMats);
    pressurePlate.position.y = 1.0 * vs;
    const gargoyleStatue = createPartGroupFromCachedEntry('gargoyle_statue', gargoyleEntry, normMats);
    root.add(plateCollar, pressurePlate, gargoyleStatue);
    root.userData.plateCollar = plateCollar;
    root.userData.pressurePlate = pressurePlate;
    root.userData.plateArmedY = 1.0 * vs;
    root.userData.plateDepressedY = 0.25 * vs;
    root.userData.gargoyleStatue = gargoyleStatue;
  } else if (mech.type === MECHANISM_TYPES.PENDULUM_GUILLOTINE_AXE) {
    // V11 Trap 1: 3D Pendulum Guillotine Executioner Axe (Continuous Ground-Flush Base Threshold + Overhead Gear Arch)
    const archFrameEntry = getOrBuildCachedPartGeometry('v11_pendulum_arch_frame_v2', () => {
      const vol = new MicroVoxelVolume(42, 42, 14);
      // Continuous ground-flush stone & bronze gear threshold baseplate connecting both gallows pillars at y = 0
      vol.box(0, 0, 3, 41, 1, 10, 0x383532, MAT_MATTE);
      vol.box(8, 1, 4, 33, 1, 9, 0x4b4844, MAT_MATTE);
      vol.box(9, 1, 6, 32, 1, 7, 0x7f1d1d, MAT_MATTE);
      // Stepped pillar plinths & twin riveted-iron gallows pillars (left x=1..6, right x=35..40)
      vol.box(0, 0, 2, 7, 4, 11, 0x383532, MAT_MATTE);
      vol.box(34, 0, 2, 41, 4, 11, 0x383532, MAT_MATTE);
      vol.box(1, 4, 4, 6, 38, 9, 0x4b4844, MAT_MATTE);
      vol.box(35, 4, 4, 40, 38, 9, 0x4b4844, MAT_MATTE);
      vol.box(0, 4, 3, 7, 5, 10, 0xb8863b, MAT_METAL);
      vol.box(34, 4, 3, 41, 5, 10, 0xb8863b, MAT_METAL);
      // Iron crossbeam & bronze gear housing at top
      vol.box(1, 36, 4, 40, 40, 9, 0x3a3f47, MAT_METAL);
      vol.cylinder(20.5, 6.5, 35, 41, 3.8, 3.8, 0xb8863b, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -21 * vs, y: 0, z: -7 * vs } };
    });

    const axeBladeEntry = getOrBuildCachedPartGeometry('v11_pendulum_crescent_axe_v2', () => {
      const vol = new MicroVoxelVolume(26, 34, 8);
      // Forged iron pendulum shaft descending from pivot (y=32 down to y=8)
      vol.box(12, 7, 3, 13, 33, 4, 0x525866, MAT_METAL);
      vol.box(11, 30, 2, 14, 33, 5, 0xb8863b, MAT_METAL);
      // Twin-crescent double executioner axe blade at bottom (y=2..15 -> safe clearance above base threshold)
      for (let y = 2; y <= 15; y++) {
        const dy = (y - 8.5) / 6.5;
        const reach = Math.round(11 * (1 - dy * dy * 0.42));
        for (let dx = -reach; dx <= reach; dx++) {
          const ax = 12 + dx;
          if (ax < 0 || ax >= 26) continue;
          const isOuterEdge = Math.abs(dx) >= reach - 2 || y <= 3;
          vol.box(ax, y, 3, ax, y, 4, isOuterEdge ? 0xdbe4ee : 0x64748b, MAT_METAL);
        }
      }
      // Glowing crimson rune core on axe hub
      vol.box(11, 8, 2, 14, 10, 5, 0xef4444, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -12.5 * vs, y: -32 * vs, z: -3.5 * vs } };
    });

    const archFrame = createPartGroupFromCachedEntry('pendulum_frame', archFrameEntry, normMats);
    const pendulumPivot = new THREE.Group();
    pendulumPivot.name = 'pendulum_pivot';
    pendulumPivot.position.set(0, 37 * vs, 0);
    const axeMesh = createPartGroupFromCachedEntry('pendulum_axe_blade', axeBladeEntry, normMats);
    pendulumPivot.add(axeMesh);
    root.add(archFrame, pendulumPivot);
    root.userData.pendulumPivot = pendulumPivot;
    root.userData.phaseOffset = Number(mech.phaseOffset) || 0;
  } else if (mech.type === MECHANISM_TYPES.SPIKE_FLIP_SLAB) {
    // V11 Trap 2: Ground-Flush Telescoping / Flipping Steel-Spiked Stone Slab (minY === 0.000m at ALL phases, zero underground poke!)
    const bezelEntry = getOrBuildCachedPartGeometry('v11_spike_slab_bezel_v2', () => {
      const vol = new MicroVoxelVolume(24, 4, 24);
      vol.box(0, 0, 0, 23, 2, 23, 0x3b3834, MAT_MATTE);
      vol.box(3, 0, 3, 20, 1, 20, 0x57534e, MAT_MATTE);
      vol.carve(3, 2, 3, 20, 3, 20);
      // Bronze gear corner rivets & amber rune warning lights
      for (const [rx, rz] of [[2, 2], [21, 2], [2, 21], [21, 21]]) {
        vol.set(rx, 2, rz, 0xf59e0b, MAT_EMISSIVE);
        vol.set(rx, 1, rz, 0xb8863b, MAT_METAL);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -12 * vs, y: 0, z: -12 * vs } };
    });

    const spikeClusterEntry = getOrBuildCachedPartGeometry('v11_spike_slab_cluster_v2', () => {
      const vol = new MicroVoxelVolume(18, 10, 18);
      vol.box(0, 0, 0, 17, 1, 17, 0x6b665f, MAT_MATTE);
      const coords = [3, 8, 14];
      for (const sx of coords) {
        for (const sz of coords) {
          vol.cone(sx, sz, 1, 9, 1.7, 0.3, 0xcbd5e1, MAT_METAL);
          vol.set(sx, 9, sz, 0xef4444, MAT_EMISSIVE);
        }
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -9 * vs, y: 0, z: -9 * vs } };
    });

    const bezel = createPartGroupFromCachedEntry('spike_bezel', bezelEntry, normMats);
    const spikeClusterPivot = createPartGroupFromCachedEntry('spike_cluster', spikeClusterEntry, normMats);
    spikeClusterPivot.position.set(0, 1.0 * vs, 0);
    spikeClusterPivot.scale.set(1, 0.12, 1);
    root.add(bezel, spikeClusterPivot);
    root.userData.spikeClusterPivot = spikeClusterPivot;
    root.userData.spikeBaseY = 1.0 * vs;
    root.userData.phaseOffset = Number(mech.phaseOffset) || 0;
  } else if (mech.type === MECHANISM_TYPES.DRAGON_MAW_FLAME_RELIEF) {
    // V11 Trap 3: Ground-Supported Fire-Breathing Bronze Dragon-Head Wall Relief + Articulated Jaw + HDR Flame Jet
    const dragonHeadEntry = getOrBuildCachedPartGeometry('v11_dragon_relief_upper_v2', () => {
      const vol = new MicroVoxelVolume(20, 24, 18);
      // Ground-flush stepped stone pedestal & carved relief backing plaque
      vol.box(0, 0, 0, 19, 2, 6, 0x383532, MAT_MATTE);
      vol.box(1, 2, 0, 18, 22, 4, 0x44403c, MAT_MATTE);
      // Sculpted bronze dragon upper skull, snout & swept horns
      vol.box(4, 10, 4, 15, 19, 14, 0xa16207, MAT_METAL);
      vol.box(6, 11, 14, 13, 16, 17, 0xb8863b, MAT_METAL);
      vol.line(4, 18, 6, 1, 23, 1, 1.1, 0xd4a843, MAT_METAL);
      vol.line(15, 18, 6, 18, 23, 1, 1.1, 0xd4a843, MAT_METAL);
      // Fangs & glowing molten dragon eyes
      vol.set(6, 10, 16, 0xf8fafc, MAT_MATTE);
      vol.set(13, 10, 16, 0xf8fafc, MAT_MATTE);
      vol.set(6, 16, 14, 0xff4500, MAT_EMISSIVE);
      vol.set(13, 16, 14, 0xff4500, MAT_EMISSIVE);
      vol.box(8, 12, 14, 11, 14, 16, 0xff6b00, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -10 * vs, y: 0, z: -2 * vs } };
    });

    const dragonJawEntry = getOrBuildCachedPartGeometry('v11_dragon_relief_jaw_v1', () => {
      const vol = new MicroVoxelVolume(12, 6, 14);
      vol.box(1, 1, 0, 10, 4, 11, 0x92400e, MAT_METAL);
      vol.set(2, 5, 10, 0xf8fafc, MAT_MATTE);
      vol.set(9, 5, 10, 0xf8fafc, MAT_MATTE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -6 * vs, y: -3 * vs, z: 0 } };
    });

    const flameJetEntry = getOrBuildCachedPartGeometry('v11_dragon_flame_jet_v1', () => {
      const vol = new MicroVoxelVolume(14, 10, 30);
      for (let z = 0; z < 28; z++) {
        const r = 1.2 + (z / 28) * 3.8;
        const col = z < 10 ? 0xfef08a : z < 20 ? 0xff7b1f : 0xef4444;
        vol.sphere(7, 5, z + 1, r, col, MAT_EMISSIVE);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -7 * vs, y: -5 * vs, z: 0 } };
    });

    const dragonUpper = createPartGroupFromCachedEntry('dragon_relief_upper', dragonHeadEntry, normMats);
    const dragonJawPivot = new THREE.Group();
    dragonJawPivot.name = 'dragon_jaw_pivot';
    dragonJawPivot.position.set(0, 9 * vs, 3 * vs);
    dragonJawPivot.add(createPartGroupFromCachedEntry('dragon_jaw', dragonJawEntry, normMats));

    const flameJetGroup = createPartGroupFromCachedEntry('dragon_flame_jet', flameJetEntry, normMats);
    flameJetGroup.position.set(0, 12 * vs, 15 * vs);
    flameJetGroup.visible = false;

    root.add(dragonUpper, dragonJawPivot, flameJetGroup);
    root.userData.dragonJawPivot = dragonJawPivot;
    root.userData.flameJetGroup = flameJetGroup;
    root.userData.phaseOffset = Number(mech.phaseOffset) || 0;
  } else if (mech.type === MECHANISM_TYPES.PRESSURE_POISON_DART_WALL) {
    // V11 Trap 4: Ground-Flush Bronze Gear Floor Pressure Plate + Multi-Nozzle Serpent Poison Blowgun Pillar
    const collarEntry = getOrBuildCachedPartGeometry('v11_poison_gear_collar_v2', () => {
      const vol = new MicroVoxelVolume(18, 3, 18);
      vol.box(0, 0, 0, 17, 1, 17, 0x33392f, MAT_MATTE);
      vol.carve(2, 1, 2, 15, 2, 15);
      vol.set(1, 1, 1, 0xb8863b, MAT_METAL);
      vol.set(16, 1, 1, 0xb8863b, MAT_METAL);
      vol.set(1, 1, 16, 0xb8863b, MAT_METAL);
      vol.set(16, 1, 16, 0xb8863b, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -9 * vs, y: 0, z: -9 * vs } };
    });

    const plateEntry = getOrBuildCachedPartGeometry('v11_poison_bronze_gear_plate_v2', () => {
      const vol = new MicroVoxelVolume(14, 2, 14);
      vol.cylinder(7, 7, 0, 1, 5.4, 5.4, 0x8c6d38, MAT_METAL);
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const tx = Math.round(7 + Math.cos(ang) * 5.8);
        const tz = Math.round(7 + Math.sin(ang) * 5.8);
        vol.box(Math.max(0, tx - 1), 0, Math.max(0, tz - 1), Math.min(13, tx), 1, Math.min(13, tz), 0xc89b3c, MAT_METAL);
      }
      vol.cylinder(7, 7, 1, 1, 2.2, 2.2, 0x33392f, MAT_MATTE);
      vol.set(7, 1, 7, 0x22c55e, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -7 * vs, y: 0, z: -7 * vs } };
    });

    const blowgunWallEntry = getOrBuildCachedPartGeometry('v11_poison_blowgun_pillar_v2', () => {
      const vol = new MicroVoxelVolume(16, 22, 8);
      vol.box(0, 0, 0, 15, 2, 6, 0x33392f, MAT_MATTE);
      vol.box(0, 2, 0, 15, 21, 5, 0x4b5548, MAT_MATTE);
      for (const nx of [3, 8, 12]) {
        for (const ny of [8, 15]) {
          vol.box(nx, ny, 4, nx + 1, ny + 1, 7, 0xb8863b, MAT_METAL);
          vol.set(nx, ny, 7, 0x4ade80, MAT_EMISSIVE);
        }
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -8 * vs, y: 0, z: -18 * vs } };
    });

    const dartVolleyEntry = getOrBuildCachedPartGeometry('v11_poison_dart_volley_v1', () => {
      const vol = new MicroVoxelVolume(14, 12, 14);
      for (const dx of [2, 7, 11]) {
        for (const dy of [2, 9]) {
          vol.box(dx, dy, 1, dx, dy, 7, 0xd4a843, MAT_METAL);
          vol.box(dx, dy, 8, dx, dy, 10, 0x22c55e, MAT_EMISSIVE);
        }
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -7 * vs, y: 6 * vs, z: -12 * vs } };
    });

    const plateCollar = createPartGroupFromCachedEntry('plate_collar', collarEntry, normMats);
    const pressurePlate = createPartGroupFromCachedEntry('pressure_plate', plateEntry, normMats);
    pressurePlate.position.y = 1.0 * vs;
    const blowgunWall = createPartGroupFromCachedEntry('blowgun_wall', blowgunWallEntry, normMats);
    const dartVolleyGroup = createPartGroupFromCachedEntry('dart_volley', dartVolleyEntry, normMats);
    dartVolleyGroup.visible = false;
    root.add(plateCollar, pressurePlate, blowgunWall, dartVolleyGroup);
    root.userData.plateCollar = plateCollar;
    root.userData.pressurePlate = pressurePlate;
    root.userData.plateArmedY = 1.0 * vs;
    root.userData.plateDepressedY = 0.25 * vs;
    root.userData.dartVolleyGroup = dartVolleyGroup;
  } else if (mech.type === MECHANISM_TYPES.ARCANE_LASER_BARRIER) {
    // V11 Trap 5: Twin Ground-Flush Obsidian Emitter Obelisks + Sweeping HDR Arcane Ray Grid
    const pylonsEntry = getOrBuildCachedPartGeometry('v11_arcane_laser_pylons_v2', () => {
      const vol = new MicroVoxelVolume(38, 28, 10);
      for (const px of [2, 32]) {
        vol.box(px - 1, 0, 1, px + 5, 3, 8, 0xb8863b, MAT_METAL);
        vol.box(px, 3, 2, px + 4, 25, 7, 0x27272a, MAT_MATTE);
        vol.box(px, 24, 2, px + 4, 26, 7, 0xb8863b, MAT_METAL);
        for (const ly of [7, 14, 21]) {
          vol.set(px === 2 ? px + 4 : px, ly, 4, 0x38bdf8, MAT_EMISSIVE);
          vol.set(px === 2 ? px + 4 : px, ly, 5, 0xe879f9, MAT_EMISSIVE);
        }
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -19 * vs, y: 0, z: -5 * vs } };
    });

    const beamsEntry = getOrBuildCachedPartGeometry('v11_arcane_laser_beams_v1', () => {
      const vol = new MicroVoxelVolume(28, 16, 4);
      vol.box(0, 1, 1, 27, 2, 2, 0x38bdf8, MAT_EMISSIVE);
      vol.box(0, 7, 1, 27, 8, 2, 0xe879f9, MAT_EMISSIVE);
      vol.box(0, 13, 1, 27, 14, 2, 0x38bdf8, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -14 * vs, y: 0, z: -2 * vs } };
    });

    const pylons = createPartGroupFromCachedEntry('laser_pylons', pylonsEntry, normMats);
    const laserBeamsGroup = createPartGroupFromCachedEntry('laser_beams', beamsEntry, normMats);
    laserBeamsGroup.position.set(0, 5 * vs, 0);
    root.add(pylons, laserBeamsGroup);
    root.userData.laserBeamsGroup = laserBeamsGroup;
    root.userData.phaseOffset = Number(mech.phaseOffset) || 0;
  } else if (mech.type === MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR) {
    // V11 Puzzle: Ground-Flush Rotating Arcane Mana-Conduit Prism Pillar (exact 18*vs turret seat, zero interpenetration!)
    const pedestalEntry = getOrBuildCachedPartGeometry('v11_prism_pedestal_v2', () => {
      const vol = new MicroVoxelVolume(18, 18, 18);
      vol.box(2, 0, 2, 15, 2, 15, 0x475569, MAT_MATTE);
      vol.cylinder(9, 9, 0, 4, 7.2, 5.8, 0x64748b, MAT_MATTE);
      vol.cylinder(9, 9, 4, 5, 6.2, 6.2, 0xb8863b, MAT_METAL);
      vol.cylinder(9, 9, 5, 16, 4.6, 4.3, 0xcbd5e1, MAT_MATTE);
      vol.cylinder(9, 9, 16, 17, 5.5, 5.5, 0xd4a843, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -9 * vs, y: 0, z: -9 * vs } };
    });

    const prismTurretEntry = getOrBuildCachedPartGeometry('v11_prism_turret_v2', () => {
      const vol = new MicroVoxelVolume(14, 16, 26);
      // Brass gear gimbal cradle seated cleanly at y = 0 above pedestal top (18*vs)
      vol.cylinder(6.5, 6.5, 0, 1, 4.2, 4.2, 0xb8863b, MAT_METAL);
      vol.box(4, 1, 4, 9, 2, 9, 0xd4a843, MAT_METAL);
      vol.box(3, 2, 6, 4, 11, 7, 0xd4a843, MAT_METAL);
      vol.box(9, 2, 6, 10, 11, 7, 0xd4a843, MAT_METAL);
      // Glowing diamond arcane prism crystal
      vol.cone(6.5, 6.5, 8, 15, 3.4, 0.4, 0x38bdf8, MAT_EMISSIVE);
      vol.cone(6.5, 6.5, 8, 3, 3.4, 0.5, 0x7dd3fc, MAT_EMISSIVE);
      // Focused refracted directional arcane light beam projecting toward +Z
      vol.box(6, 7, 10, 7, 8, 25, 0x38bdf8, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -6.5 * vs, y: 0, z: -6.5 * vs } };
    });

    const pedestal = createPartGroupFromCachedEntry('prism_pedestal', pedestalEntry, normMats);
    const prismTurretPivot = createPartGroupFromCachedEntry('prism_turret', prismTurretEntry, normMats);
    prismTurretPivot.position.y = 18 * vs;
    const initIdx = Number(mech.initialDialIndex ?? 0) & 3;
    prismTurretPivot.rotation.y = -initIdx * (Math.PI * 0.5);
    root.add(pedestal, prismTurretPivot);
    root.userData.dialRing = prismTurretPivot;
    root.userData.prismTurretPivot = prismTurretPivot;
  } else if (mech.type === MECHANISM_TYPES.ANTI_CRYSTAL_OBELISK) {
    // V11 SAO Anti-Teleportation Crystal Monster-House Obelisk (ground-flush plinth + non-clipping hover core)
    const plinthEntry = getOrBuildCachedPartGeometry('v11_anticrystal_plinth_v2', () => {
      const vol = new MicroVoxelVolume(22, 8, 22);
      vol.cylinder(11, 11, 0, 4, 9.5, 8.2, 0x1e1b2e, MAT_MATTE);
      vol.cylinder(11, 11, 4, 7, 7.0, 5.8, 0x3f3f46, MAT_METAL);
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        const rx = Math.round(11 + Math.cos(ang) * 7.5);
        const rz = Math.round(11 + Math.sin(ang) * 7.5);
        vol.set(rx, 4, rz, 0xf43f5e, MAT_EMISSIVE);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -11 * vs, y: 0, z: -11 * vs } };
    });

    const crystalClusterEntry = getOrBuildCachedPartGeometry('v11_anticrystal_cluster_v1', () => {
      const vol = new MicroVoxelVolume(18, 28, 18);
      vol.cone(9, 9, 2, 26, 4.2, 0.5, 0xe11d48, MAT_EMISSIVE);
      vol.cone(9, 9, 0, 4, 3.5, 1.0, 0x881337, MAT_MATTE);
      vol.line(9, 4, 9, 3, 17, 5, 1.7, 0xa855f7, MAT_EMISSIVE);
      vol.line(9, 4, 9, 15, 18, 13, 1.7, 0xf43f5e, MAT_EMISSIVE);
      vol.line(9, 5, 9, 14, 15, 4, 1.5, 0xc026d3, MAT_EMISSIVE);
      vol.line(9, 5, 9, 4, 16, 14, 1.5, 0xfb7185, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -9 * vs, y: 0, z: -9 * vs } };
    });

    const plinth = createPartGroupFromCachedEntry('anticrystal_plinth', plinthEntry, normMats);
    const crystalCorePivot = createPartGroupFromCachedEntry('anticrystal_core', crystalClusterEntry, normMats);
    crystalCorePivot.position.y = 8.4 * vs;
    root.add(plinth, crystalCorePivot);
    root.userData.crystalCorePivot = crystalCorePivot;
  } else if (mech.type === MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY) {
    // V17 Puzzle 1: Astral Refraction Bronze Mirror Array + Sliding Secret Stone Door
    const plinthEntry = getOrBuildCachedPartGeometry('v17_astral_mirror_plinth_v1', () => {
      const vol = new MicroVoxelVolume(22, 16, 22);
      vol.box(2, 0, 2, 19, 2, 19, 0x3f464d, MAT_MATTE);
      vol.cylinder(11, 11, 2, 6, 8.2, 6.8, 0x565f68, MAT_MATTE);
      vol.cylinder(11, 11, 6, 8, 7.0, 7.0, 0x9c7844, MAT_METAL);
      vol.cylinder(11, 11, 8, 15, 4.8, 4.4, 0x67717a, MAT_MATTE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -11 * vs, y: 0, z: -11 * vs } };
    });
    const mirrorDishEntry = getOrBuildCachedPartGeometry('v17_astral_bronze_mirror_dish_v1', () => {
      const vol = new MicroVoxelVolume(18, 18, 28);
      vol.cylinder(9, 9, 0, 2, 5.2, 5.2, 0x9c7844, MAT_METAL);
      vol.box(3, 2, 8, 4, 13, 10, 0xb58d52, MAT_METAL);
      vol.box(13, 2, 8, 14, 13, 10, 0xb58d52, MAT_METAL);
      // Concave polished bronze reflector dish + starlight focal beam
      vol.cylinder(9, 9, 5, 14, 5.6, 5.6, 0xc8a368, MAT_METAL);
      vol.sphere(9, 9.5, 10, 2.2, 0xfef08a, MAT_EMISSIVE);
      vol.box(8, 9, 11, 9, 10, 27, 0xfde047, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -9 * vs, y: 0, z: -9 * vs } };
    });
    const doorEntry = getOrBuildCachedPartGeometry('v17_astral_secret_stone_door_v1', () => {
      const vol = new MicroVoxelVolume(26, 30, 8);
      vol.box(0, 0, 1, 25, 29, 6, (x, y) => (((x + y) % 5 === 0) ? 0x485058 : 0x5c656e), MAT_MATTE);
      vol.cylinder(13, 4, 13, 17, 3.8, 3.8, 0x9c7844, MAT_METAL);
      vol.sphere(13, 15, 6, 1.8, 0x38bdf8, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -13 * vs, y: 0, z: 16 * vs } };
    });
    const plinth = createPartGroupFromCachedEntry('astral_mirror_plinth', plinthEntry, normMats);
    const mirrorTurretPivot = createPartGroupFromCachedEntry('astral_mirror_turret', mirrorDishEntry, normMats);
    mirrorTurretPivot.position.y = 15 * vs;
    const initIdx = Number(mech.initialDialIndex ?? 0) & 3;
    mirrorTurretPivot.rotation.y = -initIdx * (Math.PI * 0.5);
    const secretStoneDoorPivot = createPartGroupFromCachedEntry('astral_secret_door', doorEntry, normMats);
    root.add(plinth, mirrorTurretPivot, secretStoneDoorPivot);
    root.userData.dialRing = mirrorTurretPivot;
    root.userData.mirrorTurretPivot = mirrorTurretPivot;
    root.userData.secretStoneDoorPivot = secretStoneDoorPivot;
  } else if (mech.type === MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS) {
    // V17 Puzzle 2: Counterweight Dual-Plate Scale & Overhead Chain Portcullis
    const frameEntry = getOrBuildCachedPartGeometry('v17_counterweight_arch_frame_v1', () => {
      const vol = new MicroVoxelVolume(44, 40, 16);
      vol.box(0, 0, 2, 43, 2, 13, 0x3e4246, MAT_MATTE);
      vol.box(1, 2, 4, 6, 38, 11, 0x52575c, MAT_MATTE);
      vol.box(37, 2, 4, 42, 38, 11, 0x52575c, MAT_MATTE);
      vol.box(0, 34, 3, 43, 39, 12, 0x454a4f, MAT_MATTE);
      // Twin bronze pulley wheels
      vol.cylinder(11, 7.5, 32, 36, 3.0, 3.0, 0xa37c45, MAT_METAL);
      vol.cylinder(32, 7.5, 32, 36, 3.0, 3.0, 0xa37c45, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -22 * vs, y: 0, z: -8 * vs } };
    });
    const scalePlateEntry = getOrBuildCachedPartGeometry('v17_counterweight_scale_plate_v1', () => {
      const vol = new MicroVoxelVolume(12, 4, 12);
      vol.cylinder(6, 6, 0, 2, 5.4, 4.8, 0x9c7642, MAT_METAL);
      vol.cylinder(6, 6, 2, 3, 4.0, 4.0, 0x59534c, MAT_MATTE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -6 * vs, y: 0, z: -6 * vs } };
    });
    const grateEntry = getOrBuildCachedPartGeometry('v17_counterweight_grate_v1', () => {
      const vol = new MicroVoxelVolume(30, 32, 4);
      for (let x = 2; x <= 27; x += 4) {
        vol.box(x, 2, 1, x + 1, 31, 2, 0x4a525c, MAT_METAL);
        vol.set(x, 0, 1, 0xbcc6d1, MAT_METAL);
      }
      for (const y of [6, 15, 24, 29]) {
        vol.box(0, y, 1, 29, y + 1, 2, 0x394048, MAT_METAL);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -15 * vs, y: 0, z: -2 * vs } };
    });
    const frame = createPartGroupFromCachedEntry('counterweight_arch', frameEntry, normMats);
    const leftScalePlate = createPartGroupFromCachedEntry('left_scale_plate', scalePlateEntry, normMats);
    leftScalePlate.position.set(-11 * vs, 3.0 * vs, 10 * vs);
    const rightScalePlate = createPartGroupFromCachedEntry('right_scale_plate', scalePlateEntry, normMats);
    rightScalePlate.position.set(11 * vs, 1.5 * vs, 10 * vs);
    const portcullisGratePivot = createPartGroupFromCachedEntry('counterweight_grate', grateEntry, normMats);
    portcullisGratePivot.position.y = mech.initialState === 'open' ? 2.45 : 0.0;
    root.add(frame, leftScalePlate, rightScalePlate, portcullisGratePivot);
    root.userData.leftScalePlate = leftScalePlate;
    root.userData.rightScalePlate = rightScalePlate;
    root.userData.portcullisGratePivot = portcullisGratePivot;
  } else if (mech.type === MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE) {
    // V17 Puzzle 3: Four-Element Rune Brazier Sequence Altar
    const daisEntry = getOrBuildCachedPartGeometry('v17_four_element_brazier_dais_v1', () => {
      const vol = new MicroVoxelVolume(34, 22, 34);
      vol.cylinder(17, 17, 0, 3, 15.5, 14.5, 0x434950, MAT_MATTE);
      // Central ancient lore tablet obelisk
      vol.box(14, 3, 15, 19, 19, 18, 0x565e66, MAT_MATTE);
      vol.box(15, 8, 18, 18, 15, 18, 0xfbbf24, MAT_EMISSIVE);
      // Four corner elemental bronze braziers
      const offsets = [[7, 7, 0x5c7a72], [27, 7, 0x8c533e], [7, 27, 0x567182], [27, 27, 0x786852]];
      for (const [bx, bz, col] of offsets) {
        vol.cylinder(bx, bz, 3, 10, 3.2, 2.4, col, MAT_MATTE);
        vol.cylinder(bx, bz, 10, 13, 3.8, 3.0, 0x9c7642, MAT_METAL);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -17 * vs, y: 0, z: -17 * vs } };
    });
    const dais = createPartGroupFromCachedEntry('element_brazier_dais', daisEntry, normMats);
    root.add(dais);
    const flamePivots = {};
    const flameCoords = [
      ['wind', -10 * vs, -10 * vs, 0x6ee7b7],
      ['fire', 10 * vs, -10 * vs, 0xf59e0b],
      ['water', -10 * vs, 10 * vs, 0x67e8f9],
      ['earth', 10 * vs, 10 * vs, 0xfcd34d],
    ];
    for (const [elId, fx, fz, fHex] of flameCoords) {
      const flEntry = getOrBuildCachedPartGeometry(`v17_brazier_flame_${elId}_v1`, () => {
        const vol = new MicroVoxelVolume(8, 10, 8);
        vol.cone(4, 4, 0, 9, 2.8, 0.5, fHex, MAT_EMISSIVE);
        return { volume: vol, voxelSize: vs, originOffset: { x: -4 * vs, y: 0, z: -4 * vs } };
      });
      const flGroup = createPartGroupFromCachedEntry(`flame_${elId}`, flEntry, normMats);
      flGroup.position.set(fx, 13 * vs, fz);
      flGroup.visible = false;
      root.add(flGroup);
      flamePivots[elId] = flGroup;
    }
    root.userData.elementFlamePivots = flamePivots;
  } else if (mech.type === MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE) {
    // V17 Puzzle 4: Ancient Dwarven Gear & Copper Hydraulic Lift Bridge
    const pierEntry = getOrBuildCachedPartGeometry('v17_dwarven_hydraulic_pier_v1', () => {
      const vol = new MicroVoxelVolume(38, 22, 46);
      // Stone chasm abutments + twin copper hydraulic pressure cylinders
      vol.box(2, 0, 0, 35, 8, 7, 0x45494f, MAT_MATTE);
      vol.box(2, 0, 38, 35, 8, 45, 0x45494f, MAT_MATTE);
      vol.cylinder(5, 5, 8, 20, 2.6, 2.4, 0x9c6b49, MAT_METAL);
      vol.cylinder(32, 5, 8, 20, 2.6, 2.4, 0x9c6b49, MAT_METAL);
      vol.set(5, 20, 5, 0x38bdf8, MAT_EMISSIVE);
      vol.set(32, 20, 5, 0x38bdf8, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -19 * vs, y: -6 * vs, z: -23 * vs } };
    });
    const gearEntry = getOrBuildCachedPartGeometry('v17_dwarven_brass_cogwheel_v1', () => {
      const vol = new MicroVoxelVolume(12, 12, 4);
      vol.cylinder(6, 2, 2, 10, 4.5, 4.5, 0xb0894f, MAT_METAL);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const gx = Math.round(6 + Math.cos(a) * 5.0);
        const gy = Math.round(6 + Math.sin(a) * 5.0);
        vol.box(Math.max(0, gx - 1), Math.max(0, gy - 1), 1, Math.min(11, gx), Math.min(11, gy), 2, 0xc9a063, MAT_METAL);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -6 * vs, y: -6 * vs, z: -2 * vs } };
    });
    const deckEntry = getOrBuildCachedPartGeometry('v17_dwarven_lift_bridge_deck_v1', () => {
      const vol = new MicroVoxelVolume(26, 5, 34);
      vol.box(0, 0, 0, 25, 2, 33, (x, _y, z) => (((x + z) % 4 === 0) ? 0x4c545e : 0x66513e), MAT_MATTE);
      vol.box(0, 2, 0, 1, 4, 33, 0x9c7642, MAT_METAL);
      vol.box(24, 2, 0, 25, 4, 33, 0x9c7642, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -13 * vs, y: 0, z: -17 * vs } };
    });
    const piers = createPartGroupFromCachedEntry('hydraulic_piers', pierEntry, normMats);
    const gearWheelA = createPartGroupFromCachedEntry('dwarven_gear_a', gearEntry, normMats);
    gearWheelA.position.set(-14 * vs, 8 * vs, -16 * vs);
    const gearWheelB = createPartGroupFromCachedEntry('dwarven_gear_b', gearEntry, normMats);
    gearWheelB.position.set(14 * vs, 8 * vs, -16 * vs);
    const bridgeDeckPivot = createPartGroupFromCachedEntry('hydraulic_bridge_deck', deckEntry, normMats);
    bridgeDeckPivot.position.y = mech.initialState === 'open' ? 0.0 : -1.15;
    root.add(piers, gearWheelA, gearWheelB, bridgeDeckPivot);
    root.userData.gearWheelA = gearWheelA;
    root.userData.gearWheelB = gearWheelB;
    root.userData.bridgeDeckPivot = bridgeDeckPivot;
  } else if (mech.type === MECHANISM_TYPES.COLLAPSING_FALSE_BRICK_PITFALL) {
    // V17 Trap 7: Collapsing False-Brick Spiked Pitfall
    const pitRimEntry = getOrBuildCachedPartGeometry('v17_pitfall_rim_spikes_v1', () => {
      const vol = new MicroVoxelVolume(26, 12, 26);
      vol.box(0, 0, 0, 25, 10, 25, 0x2c3036, MAT_MATTE);
      vol.carve(3, 2, 3, 22, 11, 22);
      for (const sx of [6, 12, 18]) {
        for (const sz of [6, 12, 18]) {
          vol.cone(sx, sz, 2, 8, 1.4, 0.3, 0x94a3b8, MAT_METAL);
        }
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -13 * vs, y: -9 * vs, z: -13 * vs } };
    });
    const falseLidEntry = getOrBuildCachedPartGeometry('v17_pitfall_false_brick_lid_v1', () => {
      const vol = new MicroVoxelVolume(20, 2, 20);
      vol.box(0, 0, 0, 19, 1, 19, (x, _y, z) => (((x + z) % 5 === 0) ? 0x4b463f : 0x6b645b), MAT_MATTE);
      // Hairline fracture seam across false slab
      for (let i = 2; i < 18; i++) {
        vol.set(i, 1, Math.min(18, Math.max(1, i + ((i & 1) ? 1 : -1))), 0x292524, MAT_MATTE);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -10 * vs, y: 0, z: -10 * vs } };
    });
    const pitRim = createPartGroupFromCachedEntry('pitfall_rim', pitRimEntry, normMats);
    const falseBrickSlabPivot = createPartGroupFromCachedEntry('false_brick_slab', falseLidEntry, normMats);
    falseBrickSlabPivot.position.y = 0.02;
    root.add(pitRim, falseBrickSlabPivot);
    root.userData.falseBrickSlabPivot = falseBrickSlabPivot;
  } else if (mech.type === MECHANISM_TYPES.NECROTIC_SOUL_SIPHON_TOTEM_PILLAR) {
    // V17 Trap 8: Necrotic Soul-Siphon Totem Pillar
    const totemBaseEntry = getOrBuildCachedPartGeometry('v17_necrotic_totem_pillar_v1', () => {
      const vol = new MicroVoxelVolume(20, 30, 20);
      vol.cylinder(10, 10, 0, 4, 8.2, 7.0, 0x2b3036, MAT_MATTE);
      vol.cylinder(10, 10, 4, 24, 4.6, 3.8, 0x3b4248, MAT_MATTE);
      // Carved bone skull reliefs
      vol.box(8, 12, 13, 12, 17, 15, 0xcac6bc, MAT_MATTE);
      vol.set(9, 15, 15, 0x34d399, MAT_EMISSIVE);
      vol.set(11, 15, 15, 0x34d399, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -10 * vs, y: 0, z: -10 * vs } };
    });
    const soulCoreEntry = getOrBuildCachedPartGeometry('v17_necrotic_totem_soul_core_v1', () => {
      const vol = new MicroVoxelVolume(14, 10, 14);
      vol.cylinder(7, 7, 1, 3, 5.8, 5.8, 0x64786e, MAT_METAL);
      vol.sphere(7, 5, 7, 2.8, 0x2dd4bf, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -7 * vs, y: 0, z: -7 * vs } };
    });
    const totemBase = createPartGroupFromCachedEntry('necrotic_totem_base', totemBaseEntry, normMats);
    const totemSoulCore = createPartGroupFromCachedEntry('necrotic_totem_core', soulCoreEntry, normMats);
    totemSoulCore.position.y = 23 * vs;
    root.add(totemBase, totemSoulCore);
    root.userData.totemSoulCore = totemSoulCore;
    root.userData.phaseOffset = Number(mech.phaseOffset) || 0;
  } else if (mech.type === MECHANISM_TYPES.MAGMA_GEYSER_PRESSURE_VALVE) {
    // V17 Trap 9: Magma Geyser Pressure Valve
    const ventBaseEntry = getOrBuildCachedPartGeometry('v17_magma_geyser_vent_v1', () => {
      const vol = new MicroVoxelVolume(22, 16, 22);
      vol.cylinder(11, 11, 0, 5, 9.2, 7.6, 0x362d2b, MAT_MATTE);
      vol.cylinder(11, 11, 5, 13, 5.0, 4.4, 0x9c6848, MAT_METAL);
      vol.cylinder(11, 11, 12, 14, 2.8, 2.8, 0xff5916, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -11 * vs, y: 0, z: -11 * vs } };
    });
    const wheelEntry = getOrBuildCachedPartGeometry('v17_magma_valve_handwheel_v1', () => {
      const vol = new MicroVoxelVolume(10, 10, 4);
      vol.cylinder(5, 2, 1, 9, 4.2, 4.2, 0xb5864c, MAT_METAL);
      vol.box(1, 4, 1, 9, 5, 2, 0x8c6239, MAT_METAL);
      vol.box(4, 1, 1, 5, 9, 2, 0x8c6239, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -5 * vs, y: -5 * vs, z: -2 * vs } };
    });
    const plumeEntry = getOrBuildCachedPartGeometry('v17_magma_geyser_plume_v1', () => {
      const vol = new MicroVoxelVolume(12, 28, 12);
      for (let y = 0; y < 26; y++) {
        const rad = 1.5 + (y / 26) * 3.2;
        const col = y < 9 ? 0xfef08a : y < 18 ? 0xff7b1f : 0xd9381e;
        vol.sphere(6, y + 1, 6, rad, col, MAT_EMISSIVE);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -6 * vs, y: 0, z: -6 * vs } };
    });
    const ventBase = createPartGroupFromCachedEntry('magma_vent_base', ventBaseEntry, normMats);
    const valveWheelPivot = createPartGroupFromCachedEntry('magma_valve_wheel', wheelEntry, normMats);
    valveWheelPivot.position.set(0, 9 * vs, 6 * vs);
    const magmaPlumeGroup = createPartGroupFromCachedEntry('magma_geyser_plume', plumeEntry, normMats);
    magmaPlumeGroup.position.y = 14 * vs;
    magmaPlumeGroup.visible = false;
    root.add(ventBase, valveWheelPivot, magmaPlumeGroup);
    root.userData.valveWheelPivot = valveWheelPivot;
    root.userData.magmaPlumeGroup = magmaPlumeGroup;
    root.userData.phaseOffset = Number(mech.phaseOffset) || 0;
  } else if (mech.type === MECHANISM_TYPES.PORTCULLIS_SLAM_GATE) {
    // V11 Sliding Wrought-Iron Ambush Portcullis Gate
    const gateArchEntry = getOrBuildCachedPartGeometry('v11_portcullis_arch_v1', () => {
      const vol = new MicroVoxelVolume(42, 42, 10);
      vol.box(0, 0, 1, 5, 40, 8, 0x44403c, MAT_MATTE);
      vol.box(36, 0, 1, 41, 40, 8, 0x44403c, MAT_MATTE);
      vol.box(0, 35, 1, 41, 41, 8, 0x57534e, MAT_MATTE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -21 * vs, y: 0, z: -5 * vs } };
    });

    const ironGrateEntry = getOrBuildCachedPartGeometry('v11_portcullis_grate_v1', () => {
      const vol = new MicroVoxelVolume(32, 34, 4);
      for (let x = 2; x <= 29; x += 4) {
        vol.box(x, 2, 1, x + 1, 33, 2, 0x475569, MAT_METAL);
        // Spiked bottom tips
        vol.set(x, 0, 1, 0xcbd5e1, MAT_METAL);
        vol.set(x, 1, 1, 0x94a3b8, MAT_METAL);
      }
      for (const y of [6, 15, 24, 31]) {
        vol.box(0, y, 1, 31, y + 1, 2, 0x334155, MAT_METAL);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -16 * vs, y: 0, z: -2 * vs } };
    });

    const gateArch = createPartGroupFromCachedEntry('portcullis_arch', gateArchEntry, normMats);
    const portcullisGratePivot = createPartGroupFromCachedEntry('portcullis_grate', ironGrateEntry, normMats);
    portcullisGratePivot.position.y = mech.initialState === 'closed' ? 0 : 2.55;
    root.add(gateArch, portcullisGratePivot);
    root.userData.portcullisGratePivot = portcullisGratePivot;
  } else if (mech.type === MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE) {
    // V18 Ecological Puzzle 11: Hermit-Crab Mimic Acoustic Discerning & Iron-Piton Wedge
    const plinthEntry = getOrBuildCachedPartGeometry('v18_mimic_dual_chest_plinth_v1', () => {
      const vol = new MicroVoxelVolume(32, 14, 18);
      // Stone dais & central brass tuning-fork resonator post
      vol.box(1, 0, 2, 30, 2, 15, 0x4b4843, MAT_MATTE);
      vol.box(15, 3, 12, 16, 6, 13, 0x6b665e, MAT_MATTE);
      vol.box(15, 7, 12, 15, 10, 12, 0xd4a442, MAT_METAL);
      vol.box(16, 7, 12, 16, 10, 12, 0xd4a442, MAT_METAL);
      // Left genuine chest lower oak body + iron straps + brass lockplate
      vol.box(3, 3, 4, 12, 8, 12, 0x6e4526, MAT_MATTE);
      vol.box(3, 3, 4, 3, 8, 12, 0x3b4352, MAT_METAL);
      vol.box(12, 3, 4, 12, 8, 12, 0x3b4352, MAT_METAL);
      vol.box(7, 6, 12, 8, 8, 13, 0xc89938, MAT_METAL);
      vol.box(5, 7, 6, 10, 8, 10, 0xfbbf24, MAT_EMISSIVE);
      // Right mimic chest lower body + crimson crab-carapace lining & hidden amber eye-slits
      vol.box(19, 3, 4, 28, 7, 12, 0x694124, MAT_MATTE);
      vol.box(19, 3, 4, 19, 7, 12, 0x3b4352, MAT_METAL);
      vol.box(28, 3, 4, 28, 7, 12, 0x3b4352, MAT_METAL);
      vol.box(20, 6, 5, 27, 7, 11, 0x993829, MAT_MATTE);
      vol.set(21, 7, 12, 0xf59e0b, MAT_EMISSIVE);
      vol.set(26, 7, 12, 0xf59e0b, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -16 * vs, y: 0, z: -9 * vs } };
    });
    const genuineLidEntry = getOrBuildCachedPartGeometry('v18_genuine_chest_lid_v1', () => {
      const vol = new MicroVoxelVolume(12, 5, 10);
      vol.box(1, 0, 1, 10, 2, 9, 0x754a29, MAT_MATTE);
      vol.box(2, 3, 2, 9, 4, 8, 0x82532f, MAT_MATTE);
      vol.box(1, 0, 1, 1, 2, 9, 0x3b4352, MAT_METAL);
      vol.box(10, 0, 1, 10, 2, 9, 0x3b4352, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -5.5 * vs, y: 0, z: -1 * vs } };
    });
    const mimicLidEntry = getOrBuildCachedPartGeometry('v18_mimic_crab_lid_v1', () => {
      const vol = new MicroVoxelVolume(12, 6, 11);
      vol.box(1, 1, 1, 10, 3, 9, 0x704526, MAT_MATTE);
      vol.box(2, 4, 2, 9, 5, 8, 0x7d4e2c, MAT_MATTE);
      for (let x = 2; x <= 9; x += 2) {
        vol.set(x, 0, 9, 0xe7dfd3, MAT_MATTE);
      }
      // Hermit-crab segmented claw tips tucked under lid
      vol.line(3, 1, 9, 2, 0, 10, 1, 0xc2412d, MAT_MATTE);
      vol.line(8, 1, 9, 9, 0, 10, 1, 0xc2412d, MAT_MATTE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -5.5 * vs, y: 0, z: -1 * vs } };
    });
    const pitonEntry = getOrBuildCachedPartGeometry('v18_chilchuck_iron_piton_v1', () => {
      const vol = new MicroVoxelVolume(6, 4, 6);
      vol.line(1, 1, 0, 4, 2, 5, 1, 0x94a3b8, MAT_METAL);
      vol.box(3, 2, 4, 5, 3, 5, 0xd4a442, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -3 * vs, y: -1 * vs, z: -2 * vs } };
    });

    const plinth = createPartGroupFromCachedEntry('mimic_plinth', plinthEntry, normMats);
    const genuineChestLidPivot = createPartGroupFromCachedEntry('genuine_chest_lid', genuineLidEntry, normMats);
    genuineChestLidPivot.position.set(-8.5 * vs, 8 * vs, -5 * vs);
    const mimicChestLidPivot = createPartGroupFromCachedEntry('mimic_chest_lid', mimicLidEntry, normMats);
    mimicChestLidPivot.position.set(7.5 * vs, 7 * vs, -5 * vs);
    const ironPitonWedge = createPartGroupFromCachedEntry('chilchuck_iron_piton', pitonEntry, normMats);
    ironPitonWedge.position.set(11.5 * vs, 7.5 * vs, 3 * vs);
    ironPitonWedge.visible = false;

    root.add(plinth, genuineChestLidPivot, mimicChestLidPivot, ironPitonWedge);
    root.userData.genuineChestLidPivot = genuineChestLidPivot;
    root.userData.mimicChestLidPivot = mimicChestLidPivot;
    root.userData.ironPitonWedge = ironPitonWedge;
  } else if (mech.type === MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER) {
    // V18 Ecological Puzzle 12: Wormwood Smoke Brazier & Living-Armor Colony (saga_03)
    const alcoveEntry = getOrBuildCachedPartGeometry('v18_wormwood_brazier_alcove_v1', () => {
      const vol = new MicroVoxelVolume(24, 22, 22);
      vol.box(2, 0, 2, 21, 2, 19, 0x4b4f4b, MAT_MATTE);
      vol.box(3, 2, 2, 20, 17, 4, 0x575c57, MAT_MATTE);
      // Geothermal copper steam riser pipe & valve wheel
      vol.cylinder(5, 5, 2, 13, 1.3, 1.3, 0xb87a44, MAT_METAL);
      vol.line(5, 7, 5, 11, 5, 13, 1, 0xb87a44, MAT_METAL);
      // Hammered bronze wormwood tripod brazier
      vol.cylinder(12, 14, 2, 6, 2.4, 3.6, 0xc4953a, MAT_METAL);
      vol.cylinder(12, 14, 6, 7, 3.8, 4.0, 0x374151, MAT_METAL);
      vol.box(10, 7, 12, 14, 7, 16, 0x65a30d, MAT_MATTE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -12 * vs, y: 0, z: -11 * vs } };
    });
    const armorEntry = getOrBuildCachedPartGeometry('v18_veteran_living_armor_v1', () => {
      const vol = new MicroVoxelVolume(14, 18, 10);
      // Greaves, cuirass, helm, chipped oak-leaf pauldron & engraved silver wedding ring glint
      vol.box(4, 0, 4, 5, 6, 5, 0x475569, MAT_METAL);
      vol.box(8, 0, 4, 9, 6, 5, 0x475569, MAT_METAL);
      vol.box(3, 6, 3, 10, 12, 6, 0x64748b, MAT_METAL);
      vol.box(1, 10, 3, 3, 13, 6, 0xc89938, MAT_METAL);
      vol.box(10, 10, 3, 11, 12, 5, 0x475569, MAT_METAL);
      vol.box(5, 13, 3, 8, 16, 6, 0x64748b, MAT_METAL);
      vol.set(6, 9, 6, 0xfef08a, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -7 * vs, y: 0, z: -5 * vs } };
    });
    const smokeEntry = getOrBuildCachedPartGeometry('v18_wormwood_herbal_smoke_v1', () => {
      const vol = new MicroVoxelVolume(10, 14, 10);
      vol.sphere(5, 2, 5, 2.0, 0x84cc16, MAT_EMISSIVE);
      vol.sphere(4, 6, 5, 2.3, 0xa3e635, MAT_EMISSIVE);
      vol.sphere(6, 10, 4, 1.8, 0xd9f99d, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -5 * vs, y: 0, z: -5 * vs } };
    });

    const alcove = createPartGroupFromCachedEntry('wormwood_alcove', alcoveEntry, normMats);
    const livingArmorStandPivot = createPartGroupFromCachedEntry('veteran_living_armor', armorEntry, normMats);
    livingArmorStandPivot.position.set(0, 2 * vs, -3 * vs);
    const wormwoodSmokePlumeGroup = createPartGroupFromCachedEntry('wormwood_smoke_plume', smokeEntry, normMats);
    wormwoodSmokePlumeGroup.position.set(0, 7 * vs, 3 * vs);
    wormwoodSmokePlumeGroup.visible = false;

    root.add(alcove, livingArmorStandPivot, wormwoodSmokePlumeGroup);
    root.userData.livingArmorStandPivot = livingArmorStandPivot;
    root.userData.wormwoodSmokePlumeGroup = wormwoodSmokePlumeGroup;
  } else if (mech.type === MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR) {
    // V18 Ecological Puzzle 13: Subterranean River Walking-Mushroom Spore Bridge
    const banksEntry = getOrBuildCachedPartGeometry('v18_dark_river_spore_banks_v1', () => {
      const vol = new MicroVoxelVolume(28, 12, 32);
      vol.box(2, 0, 1, 25, 5, 6, 0x465057, MAT_MATTE);
      vol.box(2, 0, 25, 25, 5, 30, 0x465057, MAT_MATTE);
      vol.box(2, 0, 7, 25, 1, 24, 0x16324f, MAT_MATTE);
      for (let x = 5; x <= 23; x += 4) {
        vol.set(x, 1, 15, 0x38bdf8, MAT_EMISSIVE);
      }
      // Near-bank grain-bran & glowing spore dispersal trough
      vol.box(4, 5, 2, 11, 7, 5, 0x6e4728, MAT_MATTE);
      vol.box(5, 7, 3, 10, 7, 4, 0xfacc15, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -14 * vs, y: 0, z: -16 * vs } };
    });
    const mushroomBridgeEntry = getOrBuildCachedPartGeometry('v18_walking_mushroom_bridge_v1', () => {
      const vol = new MicroVoxelVolume(22, 12, 20);
      const caps = [
        [9, 4, 4.2],
        [12, 10, 4.8],
        [10, 16, 4.2],
      ];
      for (const [mx, mz, r] of caps) {
        vol.box(mx - 1, 0, mz - 1, mx - 1, 2, mz, 0xe7d8c1, MAT_MATTE);
        vol.box(mx + 1, 0, mz, mx + 1, 2, mz + 1, 0xe7d8c1, MAT_MATTE);
        vol.cylinder(mx, mz, 2, 6, 1.8, 1.5, 0xf3e8d2, MAT_MATTE);
        vol.cylinder(mx, mz, 6, 8, r, r * 0.74, 0xc47f3b, MAT_MATTE);
        vol.cylinder(mx, mz, 8, 9, r * 0.56, r * 0.22, 0xa8682a, MAT_MATTE);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -11 * vs, y: 0, z: -10 * vs } };
    });

    const banks = createPartGroupFromCachedEntry('spore_river_banks', banksEntry, normMats);
    const mushroomBridgeClusterPivot = createPartGroupFromCachedEntry('walking_mushroom_bridge', mushroomBridgeEntry, normMats);
    mushroomBridgeClusterPivot.position.y = mech.initialState === 'open' ? 1 * vs : -5.5 * vs;
    root.add(banks, mushroomBridgeClusterPivot);
    root.userData.mushroomBridgeClusterPivot = mushroomBridgeClusterPivot;
  } else if (mech.type === MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK) {
    // V18 Ecological Puzzle 14: Sunken Canal Brass Sluice-Winch & Waterwheel Lock (saga_05)
    const canalLockEntry = getOrBuildCachedPartGeometry('v18_sunken_canal_lock_masonry_v1', () => {
      const vol = new MicroVoxelVolume(30, 24, 22);
      vol.box(1, 0, 2, 6, 18, 19, 0x4c575e, MAT_MATTE);
      vol.box(23, 0, 2, 28, 18, 19, 0x4c575e, MAT_MATTE);
      vol.box(6, 15, 4, 23, 18, 17, 0x5a666e, MAT_MATTE);
      // Brass worm-gear winch stand atop bridge arch
      vol.cylinder(18, 10, 18, 22, 2.4, 2.0, 0xc99a3b, MAT_METAL);
      // Submerged silver-mirror artisan Tobias secret cellar doorway in right pier
      vol.box(22, 2, 8, 23, 9, 13, 0xc99a3b, MAT_METAL);
      vol.box(22, 3, 9, 22, 8, 12, 0x22d3ee, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -15 * vs, y: 0, z: -11 * vs } };
    });
    const wheelEntry = getOrBuildCachedPartGeometry('v18_canal_drain_waterwheel_v1', () => {
      const vol = new MicroVoxelVolume(6, 14, 14);
      vol.cylinder(3, 7, 5, 9, 2.2, 2.2, 0xc99a3b, MAT_METAL);
      vol.box(2, 1, 6, 3, 13, 7, 0x6e4728, MAT_MATTE);
      vol.box(2, 6, 1, 3, 7, 13, 0x6e4728, MAT_MATTE);
      for (let deg = 0; deg < 360; deg += 30) {
        const rad = (deg * Math.PI) / 180;
        const py = Math.round(7 + Math.sin(rad) * 5.2);
        const pz = Math.round(7 + Math.cos(rad) * 5.2);
        vol.box(1, py, pz, 4, py, pz, 0xb58632, MAT_METAL);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -3 * vs, y: -7 * vs, z: -7 * vs } };
    });
    const waterSlabEntry = getOrBuildCachedPartGeometry('v18_canal_water_level_slab_v1', () => {
      const vol = new MicroVoxelVolume(16, 8, 14);
      vol.box(0, 0, 0, 15, 6, 13, 0x1d4e6e, MAT_MATTE);
      vol.box(1, 6, 1, 14, 6, 12, 0x38bdf8, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -8 * vs, y: 0, z: -7 * vs } };
    });

    const canalLock = createPartGroupFromCachedEntry('sunken_canal_lock', canalLockEntry, normMats);
    const canalWaterwheelPivot = createPartGroupFromCachedEntry('canal_waterwheel', wheelEntry, normMats);
    canalWaterwheelPivot.position.set(-5 * vs, 10 * vs, 0);
    const canalWaterSurfaceGroup = createPartGroupFromCachedEntry('canal_water_surface', waterSlabEntry, normMats);
    canalWaterSurfaceGroup.position.y = mech.initialState === 'open' ? -4.5 * vs : 2.5 * vs;
    root.add(canalLock, canalWaterwheelPivot, canalWaterSurfaceGroup);
    root.userData.canalWaterwheelPivot = canalWaterwheelPivot;
    root.userData.canalWaterSurfaceGroup = canalWaterSurfaceGroup;
  } else if (mech.type === MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED) {
    // V18 Ecological Puzzle 15: Conservatory Mandrake Earmuff & Honey-Tea Harvest Bed (saga_07)
    const bedEntry = getOrBuildCachedPartGeometry('v18_mandrake_conservatory_bed_v1', () => {
      const vol = new MicroVoxelVolume(22, 16, 22);
      vol.box(2, 0, 2, 19, 5, 19, 0x5c574f, MAT_MATTE);
      vol.box(3, 5, 3, 18, 6, 18, 0x734b2c, MAT_MATTE);
      vol.box(4, 4, 4, 17, 6, 17, 0x3b2618, MAT_MATTE);
      // Timber earmuff rack & warm copper Ceylon honey-tea kettle
      vol.box(3, 6, 3, 4, 12, 4, 0x6e4728, MAT_MATTE);
      vol.sphere(4, 11, 5, 1.4, 0xfef3c7, MAT_MATTE);
      vol.cylinder(16, 6, 6, 10, 2.0, 1.5, 0xcf9b3e, MAT_METAL);
      vol.set(16, 10, 6, 0xf59e0b, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -11 * vs, y: 0, z: -11 * vs } };
    });
    const mandrakeEntry = getOrBuildCachedPartGeometry('v18_century_mandrake_king_v1', () => {
      const vol = new MicroVoxelVolume(12, 14, 12);
      vol.cylinder(6, 6, 1, 6, 1.9, 2.3, 0xc8a273, MAT_MATTE);
      vol.sphere(6, 7, 6, 1.8, 0xd6b283, MAT_MATTE);
      vol.line(3, 5, 6, 9, 5, 6, 1, 0xc8a273, MAT_MATTE);
      vol.cone(6, 6, 9, 13, 3.2, 0.8, 0x22c55e, MAT_MATTE);
      vol.set(6, 12, 6, 0x4ade80, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -6 * vs, y: 0, z: -6 * vs } };
    });

    const bed = createPartGroupFromCachedEntry('mandrake_bed', bedEntry, normMats);
    const mandrakeKingPivot = createPartGroupFromCachedEntry('mandrake_king', mandrakeEntry, normMats);
    mandrakeKingPivot.position.y = 4 * vs;
    root.add(bed, mandrakeKingPivot);
    root.userData.mandrakeKingPivot = mandrakeKingPivot;
  } else if (mech.type === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL) {
    // V18 Ecological Puzzle 16: Dungeon-Cleaner 7th-Column Dovetail Keystone Wall (saga_10)
    const frameEntry = getOrBuildCachedPartGeometry('v18_cleaner_keystone_arch_frame_v1', () => {
      const vol = new MicroVoxelVolume(32, 26, 12);
      vol.box(1, 0, 2, 6, 22, 9, 0x57534d, MAT_MATTE);
      vol.box(25, 0, 2, 30, 22, 9, 0x57534d, MAT_MATTE);
      vol.box(1, 18, 2, 30, 24, 9, 0x66615a, MAT_MATTE);
      // Lost-and-found niche holding Dwarven brass folding ruler
      vol.box(3, 9, 9, 5, 11, 10, 0xd4a442, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -16 * vs, y: 0, z: -6 * vs } };
    });
    const beetleLeafLeftEntry = getOrBuildCachedPartGeometry('v18_cleaner_beetle_door_left_v1', () => {
      const vol = new MicroVoxelVolume(10, 18, 6);
      vol.box(0, 0, 1, 9, 17, 4, 0x635e57, MAT_MATTE);
      vol.set(4, 6, 5, 0xb45309, MAT_METAL);
      vol.set(7, 12, 5, 0xb45309, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -10 * vs, y: 0, z: -3 * vs } };
    });
    const beetleLeafRightEntry = getOrBuildCachedPartGeometry('v18_cleaner_beetle_door_right_v1', () => {
      const vol = new MicroVoxelVolume(10, 18, 6);
      vol.box(0, 0, 1, 9, 17, 4, 0x635e57, MAT_MATTE);
      vol.set(2, 6, 5, 0xb45309, MAT_METAL);
      vol.set(5, 12, 5, 0xb45309, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: 0, y: 0, z: -3 * vs } };
    });
    const keystoneEntry = getOrBuildCachedPartGeometry('v18_seventh_dovetail_keystone_v1', () => {
      const vol = new MicroVoxelVolume(6, 5, 8);
      vol.box(1, 0, 1, 4, 4, 6, 0xc89938, MAT_METAL);
      vol.set(2, 2, 7, 0xfbbf24, MAT_EMISSIVE);
      vol.set(3, 2, 7, 0xfbbf24, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -3 * vs, y: 0, z: -4 * vs } };
    });

    const archFrame = createPartGroupFromCachedEntry('cleaner_arch_frame', frameEntry, normMats);
    const cleanerLeftPanelPivot = createPartGroupFromCachedEntry('cleaner_left_panel', beetleLeafLeftEntry, normMats);
    const cleanerRightPanelPivot = createPartGroupFromCachedEntry('cleaner_right_panel', beetleLeafRightEntry, normMats);
    const seventhColKeystonePivot = createPartGroupFromCachedEntry('seventh_dovetail_keystone', keystoneEntry, normMats);
    seventhColKeystonePivot.position.set(0, 15 * vs, 0);

    if (mech.initialState === 'open') {
      cleanerLeftPanelPivot.position.x = -8 * vs;
      cleanerRightPanelPivot.position.x = 8 * vs;
      seventhColKeystonePivot.position.y = 18.5 * vs;
    }

    root.add(archFrame, cleanerLeftPanelPivot, cleanerRightPanelPivot, seventhColKeystonePivot);
    root.userData.cleanerLeftPanelPivot = cleanerLeftPanelPivot;
    root.userData.cleanerRightPanelPivot = cleanerRightPanelPivot;
    root.userData.seventhColKeystonePivot = seventhColKeystonePivot;
  } else if (mech.type === MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION) {
    // V18 Living Device 17: Subterranean Cottage Stone Hearth & Monster-Stewpot Station
    const hearthEntry = getOrBuildCachedPartGeometry('v18_subterranean_cottage_hearth_v1', () => {
      const vol = new MicroVoxelVolume(26, 26, 20);
      vol.box(2, 0, 2, 23, 2, 17, 0x5a534b, MAT_MATTE);
      vol.box(3, 2, 3, 7, 14, 12, 0x696056, MAT_MATTE);
      vol.box(18, 2, 3, 22, 14, 12, 0x696056, MAT_MATTE);
      vol.box(3, 2, 3, 22, 15, 6, 0x574f47, MAT_MATTE);
      vol.box(6, 15, 3, 19, 24, 9, 0x635b52, MAT_MATTE);
      // Timber mantelpiece + predecessor's leather-bound dungeon cooking journal & spice jars
      vol.box(2, 14, 6, 23, 15, 13, 0x73492a, MAT_MATTE);
      vol.box(5, 16, 8, 9, 17, 11, 0x7c2d12, MAT_MATTE);
      vol.cylinder(19, 9, 16, 18, 1.2, 1.0, 0xc7923e, MAT_METAL);
      // Firewood logs & wrought-iron trammel bar
      vol.box(8, 2, 7, 17, 3, 11, 0x5c3a21, MAT_MATTE);
      vol.line(7, 12, 9, 14, 12, 9, 1, 0x333a45, MAT_METAL);
      return { volume: vol, voxelSize: vs, originOffset: { x: -13 * vs, y: 0, z: -10 * vs } };
    });
    const embersEntry = getOrBuildCachedPartGeometry('v18_hearth_fire_embers_v1', () => {
      const vol = new MicroVoxelVolume(10, 6, 6);
      vol.box(1, 0, 1, 8, 2, 4, 0xf97316, MAT_EMISSIVE);
      vol.sphere(5, 3, 3, 1.8, 0xfbbf24, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -5 * vs, y: 0, z: -3 * vs } };
    });
    const stewpotEntry = getOrBuildCachedPartGeometry('v18_dungeon_meshi_iron_stewpot_v1', () => {
      const vol = new MicroVoxelVolume(10, 10, 10);
      vol.box(5, 5, 5, 5, 9, 5, 0x374151, MAT_METAL);
      vol.cylinder(5, 5, 1, 5, 3.2, 3.8, 0x272e38, MAT_METAL);
      vol.cylinder(5, 5, 4, 5, 3.2, 3.2, 0xfbbf24, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -5 * vs, y: -9 * vs, z: -5 * vs } };
    });

    const hearth = createPartGroupFromCachedEntry('cottage_hearth', hearthEntry, normMats);
    const hearthFireEmbersGroup = createPartGroupFromCachedEntry('hearth_fire_embers', embersEntry, normMats);
    hearthFireEmbersGroup.position.set(0, 3 * vs, -1 * vs);
    const ironStewpotPivot = createPartGroupFromCachedEntry('iron_monster_stewpot', stewpotEntry, normMats);
    ironStewpotPivot.position.set(0, 12 * vs, -1 * vs);

    root.add(hearth, hearthFireEmbersGroup, ironStewpotPivot);
    root.userData.hearthFireEmbersGroup = hearthFireEmbersGroup;
    root.userData.ironStewpotPivot = ironStewpotPivot;
  } else if (mech.type === MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL) {
    // V18 Ecological Puzzle 18: Otherworlder Three-Ring Hexagram Astrolabe Dial (saga_02)
    const pedestalEntry = getOrBuildCachedPartGeometry('v18_otherworlder_astrolabe_pedestal_v1', () => {
      const vol = new MicroVoxelVolume(22, 16, 22);
      vol.cylinder(11, 11, 0, 3, 8.5, 7.5, 0x343842, MAT_MATTE);
      vol.cylinder(11, 11, 3, 10, 5.2, 4.5, 0x434957, MAT_MATTE);
      vol.cylinder(11, 11, 9, 10, 5.2, 5.2, 0xd4a442, MAT_METAL);
      // Brass pocketwatch lectern (11:42 astral escapement reference)
      vol.box(9, 5, 15, 13, 8, 17, 0xc89938, MAT_METAL);
      vol.set(11, 8, 16, 0xfef08a, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -11 * vs, y: 0, z: -11 * vs } };
    });
    const outerRingEntry = getOrBuildCachedPartGeometry('v18_astrolabe_outer_ring_v1', () => {
      const vol = new MicroVoxelVolume(16, 16, 4);
      for (let deg = 0; deg < 360; deg += 12) {
        const rad = (deg * Math.PI) / 180;
        vol.set(Math.round(8 + Math.cos(rad) * 6.5), Math.round(8 + Math.sin(rad) * 6.5), 2, 0x4f5666, MAT_MATTE);
      }
      return { volume: vol, voxelSize: vs, originOffset: { x: -8 * vs, y: -8 * vs, z: -2 * vs } };
    });
    const innerHexEntry = getOrBuildCachedPartGeometry('v18_astrolabe_inner_hexagram_v1', () => {
      const vol = new MicroVoxelVolume(12, 12, 12);
      for (let deg = 0; deg < 360; deg += 15) {
        const rad = (deg * Math.PI) / 180;
        vol.set(Math.round(6 + Math.cos(rad) * 4.5), 6, Math.round(6 + Math.sin(rad) * 4.5), 0xd4a442, MAT_METAL);
        vol.set(6, Math.round(6 + Math.cos(rad) * 3.5), Math.round(6 + Math.sin(rad) * 3.5), 0xe6b956, MAT_METAL);
      }
      vol.sphere(6, 6, 6, 1.6, 0x60a5fa, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -6 * vs, y: -6 * vs, z: -6 * vs } };
    });
    const cofferEntry = getOrBuildCachedPartGeometry('v18_otherworlder_secret_coffer_v1', () => {
      const vol = new MicroVoxelVolume(8, 4, 6);
      vol.box(1, 0, 0, 6, 3, 5, 0x3b4352, MAT_METAL);
      vol.box(2, 2, 1, 5, 3, 4, 0x60a5fa, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -4 * vs, y: 0, z: -3 * vs } };
    });

    const pedestal = createPartGroupFromCachedEntry('astrolabe_pedestal', pedestalEntry, normMats);
    const outerAstrolabeRingPivot = createPartGroupFromCachedEntry('astrolabe_outer_ring', outerRingEntry, normMats);
    outerAstrolabeRingPivot.position.set(0, 17 * vs, 0);
    const innerHexagramCorePivot = createPartGroupFromCachedEntry('astrolabe_inner_hexagram', innerHexEntry, normMats);
    innerHexagramCorePivot.position.set(0, 17 * vs, 0);
    const secretCofferDrawerPivot = createPartGroupFromCachedEntry('astrolabe_secret_coffer', cofferEntry, normMats);
    secretCofferDrawerPivot.position.set(0, 2 * vs, 4 * vs);

    root.add(pedestal, outerAstrolabeRingPivot, innerHexagramCorePivot, secretCofferDrawerPivot);
    root.userData.outerAstrolabeRingPivot = outerAstrolabeRingPivot;
    root.userData.innerHexagramCorePivot = innerHexagramCorePivot;
    root.userData.secretCofferDrawerPivot = secretCofferDrawerPivot;
  } else {
    // MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE
    const winchFrameEntry = getOrBuildCachedPartGeometry('winch_frame_stanchion_v1', () => {
      const vol = new MicroVoxelVolume(20, 18, 16);
      vol.box(1, 0, 2, 18, 2, 13, 0x57534e, MAT_MATTE);
      vol.box(2, 2, 5, 4, 14, 10, 0x5c3d24, MAT_MATTE);
      vol.box(15, 2, 5, 17, 14, 10, 0x5c3d24, MAT_MATTE);
      vol.cylinder(4, 7.5, 8, 12, 2.5, 2.5, 0x525866, MAT_METAL);
      vol.cylinder(15, 7.5, 8, 12, 2.5, 2.5, 0x525866, MAT_METAL);
      vol.set(3, 15, 7, 0xffb347, MAT_EMISSIVE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -10 * vs, y: 0, z: -8 * vs } };
    });

    const drumEntry = getOrBuildCachedPartGeometry('winch_chain_drum_v1', () => {
      const vol = new MicroVoxelVolume(16, 10, 10);
      for (let x = 1; x <= 14; x++) {
        const isChain = (x & 1) === 0;
        vol.box(x, 3, 3, x, 6, 6, isChain ? 0x6d7585 : 0x6e492d, isChain ? MAT_METAL : MAT_MATTE);
      }
      vol.box(13, 0, 4, 14, 9, 5, 0x4a311d, MAT_MATTE);
      vol.box(13, 4, 0, 14, 5, 9, 0x4a311d, MAT_MATTE);
      return { volume: vol, voxelSize: vs, originOffset: { x: -8 * vs, y: -4.5 * vs, z: -4.5 * vs } };
    });

    const winchBase = createPartGroupFromCachedEntry('winch_frame', winchFrameEntry, normMats);
    const winchDrum = createPartGroupFromCachedEntry('winch_drum', drumEntry, normMats);
    winchDrum.position.set(0, 10 * vs, -0.5 * vs);
    root.add(winchBase, winchDrum);
    root.userData.winchDrum = winchDrum;
  }

  root.userData.mechanismId = mech.id;
  root.userData.mechanismType = mech.type;
  root.userData.settlementId = mech.settlementId;
  return root;
}

export const buildLabyrinthTrap3DMesh = buildMechanism3DMesh;

/**
 * Updates 60fps procedural 3D kinematics on any V11 Labyrinth trap, prism, anti-crystal, or portcullis mesh.
 * Also returns `{ hazardWindowOpen: boolean }` indicating if a periodic trap is currently in its lethal strike phase.
 */
export function updateLabyrinthTrapKinematics(mesh, stateObj, elapsedSec = 0, dt = 0.016) {
  if (!mesh || !stateObj) return { hazardWindowOpen: false };
  const lerpRate = Math.min(1.0, Math.max(0.05, dt * 8.5));
  const disarmed = Boolean(stateObj.disarmed || stateObj.state === 'disarmed');
  const phase = Number(stateObj.def?.phaseOffset ?? mesh.userData.phaseOffset ?? 0);
  const t = elapsedSec + phase;

  if (stateObj.type === MECHANISM_TYPES.PENDULUM_GUILLOTINE_AXE && mesh.userData.pendulumPivot) {
    if (disarmed) {
      mesh.userData.pendulumPivot.rotation.z += (0 - mesh.userData.pendulumPivot.rotation.z) * lerpRate;
      stateObj.hazardWindowOpen = false;
      return { hazardWindowOpen: false };
    }
    const speed = Number(stateObj.def?.swingSpeed) || 2.45;
    const maxAngle = Number(stateObj.def?.maxSwingRad) || 1.12;
    const s = Math.sin(t * speed);
    mesh.userData.pendulumPivot.rotation.z = s * maxAngle;
    const lethal = Math.abs(s) < 0.55;
    stateObj.hazardWindowOpen = lethal;
    return { hazardWindowOpen: lethal };
  }

  if (stateObj.type === MECHANISM_TYPES.SPIKE_FLIP_SLAB && mesh.userData.spikeClusterPivot) {
    const baseY = mesh.userData.spikeBaseY ?? MECHANISM_VOXEL_SIZE;
    mesh.userData.spikeClusterPivot.position.y = baseY;
    if (disarmed) {
      const curScale = mesh.userData.spikeClusterPivot.scale.y;
      mesh.userData.spikeClusterPivot.scale.y = curScale + (0.10 - curScale) * lerpRate;
      stateObj.hazardWindowOpen = false;
      return { hazardWindowOpen: false };
    }
    const period = Math.max(1.2, Number(stateObj.def?.cyclePeriodSec) || 3.2);
    const cyc = ((t % period) + period) % period;
    const ratio = cyc / period;
    // 0.0..0.55 retracted inside flush stone housing -> 0.55..0.64 telegraph quiver -> 0.64..0.90 lethal thrust (zero underground poke!)
    let targetScaleY = 0.12;
    let lethal = false;
    if (ratio >= 0.55 && ratio < 0.64) {
      targetScaleY = 0.30 + Math.sin(t * 45) * 0.04;
    } else if (ratio >= 0.64 && ratio < 0.90) {
      targetScaleY = 1.0;
      lethal = true;
    }
    const curScale = mesh.userData.spikeClusterPivot.scale.y;
    mesh.userData.spikeClusterPivot.scale.y = curScale + (targetScaleY - curScale) * Math.min(1, dt * 16);
    stateObj.hazardWindowOpen = lethal;
    return { hazardWindowOpen: lethal };
  }

  if (stateObj.type === MECHANISM_TYPES.DRAGON_MAW_FLAME_RELIEF) {
    const jaw = mesh.userData.dragonJawPivot;
    const jet = mesh.userData.flameJetGroup;
    if (disarmed) {
      if (jaw) jaw.rotation.x += (0 - jaw.rotation.x) * lerpRate;
      if (jet) jet.visible = false;
      stateObj.hazardWindowOpen = false;
      return { hazardWindowOpen: false };
    }
    const period = Math.max(1.5, Number(stateObj.def?.cyclePeriodSec) || 4.0);
    const ratio = (((t % period) + period) % period) / period;
    const breathing = ratio >= 0.52 && ratio <= 0.90;
    if (jaw) {
      const targetJaw = breathing ? 0.52 : ratio >= 0.44 && ratio < 0.52 ? 0.22 : 0.0;
      jaw.rotation.x += (targetJaw - jaw.rotation.x) * Math.min(1, dt * 12);
    }
    if (jet) {
      jet.visible = breathing;
      if (breathing) {
        jet.scale.set(
          1 + Math.sin(t * 24) * 0.12,
          1 + Math.cos(t * 20) * 0.10,
          0.92 + Math.sin(t * 18) * 0.14
        );
      }
    }
    stateObj.hazardWindowOpen = breathing;
    return { hazardWindowOpen: breathing };
  }

  if (
    stateObj.type === MECHANISM_TYPES.PRESSURE_POISON_DART_WALL ||
    stateObj.type === MECHANISM_TYPES.GARGOYLE_PRESSURE_TRAP
  ) {
    if (mesh.userData.pressurePlate) {
      const armedY = mesh.userData.plateArmedY ?? MECHANISM_VOXEL_SIZE;
      const depressedY = mesh.userData.plateDepressedY ?? MECHANISM_VOXEL_SIZE * 0.25;
      const targetY = disarmed || stateObj.state === 'triggered' ? depressedY : armedY;
      mesh.userData.pressurePlate.position.y += (targetY - mesh.userData.pressurePlate.position.y) * lerpRate;
    }
    if (mesh.userData.dartVolleyGroup) {
      if (stateObj._dartAnimTimer > 0) {
        stateObj._dartAnimTimer = Math.max(0, stateObj._dartAnimTimer - dt);
        mesh.userData.dartVolleyGroup.visible = stateObj._dartAnimTimer > 0;
        mesh.userData.dartVolleyGroup.position.z = (1 - stateObj._dartAnimTimer / 0.45) * 2.2;
      } else {
        mesh.userData.dartVolleyGroup.visible = false;
      }
    }
    stateObj.hazardWindowOpen = !disarmed;
    return { hazardWindowOpen: !disarmed };
  }

  if (stateObj.type === MECHANISM_TYPES.ARCANE_LASER_BARRIER && mesh.userData.laserBeamsGroup) {
    const beams = mesh.userData.laserBeamsGroup;
    if (disarmed) {
      beams.visible = false;
      stateObj.hazardWindowOpen = false;
      return { hazardWindowOpen: false };
    }
    const period = Math.max(1.2, Number(stateObj.def?.cyclePeriodSec) || 2.8);
    const ratio = (((t % period) + period) % period) / period;
    const active = ratio < (Number(stateObj.def?.activeDutyRatio) || 0.75);
    beams.visible = active;
    if (active) {
      beams.position.y = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.6));
    }
    stateObj.hazardWindowOpen = active;
    return { hazardWindowOpen: active };
  }

  if (stateObj.type === MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR && mesh.userData.prismTurretPivot) {
    const targetY = -stateObj.dialIndex * (Math.PI * 0.5);
    mesh.userData.prismTurretPivot.rotation.y += (targetY - mesh.userData.prismTurretPivot.rotation.y) * lerpRate;
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.ANTI_CRYSTAL_OBELISK && mesh.userData.crystalCorePivot) {
    const core = mesh.userData.crystalCorePivot;
    if (stateObj.shattered || stateObj.state === 'shattered' || stateObj.solved) {
      core.visible = false;
    } else {
      core.visible = true;
      core.rotation.y += dt * 1.35;
      core.position.y = 8.4 * MECHANISM_VOXEL_SIZE + (0.5 + 0.5 * Math.sin(t * 2.8)) * 0.07;
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY) {
    if (mesh.userData.mirrorTurretPivot) {
      const targetY = -stateObj.dialIndex * (Math.PI * 0.5);
      mesh.userData.mirrorTurretPivot.rotation.y += (targetY - mesh.userData.mirrorTurretPivot.rotation.y) * lerpRate;
    }
    if (mesh.userData.secretStoneDoorPivot) {
      const targetDoorY = stateObj.solved ? -2.45 : 0.0;
      mesh.userData.secretStoneDoorPivot.position.y +=
        (targetDoorY - mesh.userData.secretStoneDoorPivot.position.y) * lerpRate;
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS) {
    const isOpen = stateObj.solved || stateObj.state === 'open';
    if (mesh.userData.portcullisGratePivot) {
      const targetY = isOpen ? 2.45 : 0.0;
      mesh.userData.portcullisGratePivot.position.y +=
        (targetY - mesh.userData.portcullisGratePivot.position.y) * lerpRate;
    }
    if (mesh.userData.leftScalePlate && mesh.userData.rightScalePlate) {
      const diff = clampWeightDiff((stateObj.leftWeightKg ?? 25) - (stateObj.rightWeightKg ?? 60));
      mesh.userData.leftScalePlate.position.y = (2.2 - diff * 0.015) * MECHANISM_VOXEL_SIZE;
      mesh.userData.rightScalePlate.position.y = (2.2 + diff * 0.015) * MECHANISM_VOXEL_SIZE;
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE && mesh.userData.elementFlamePivots) {
    const lit = new Set(stateObj.ignitedElements || []);
    for (const [elId, flGroup] of Object.entries(mesh.userData.elementFlamePivots)) {
      const isLit = stateObj.solved || lit.has(elId);
      flGroup.visible = isLit;
      if (isLit) {
        const s = 0.92 + 0.14 * Math.sin(t * 9.0 + elId.length);
        flGroup.scale.set(s, 0.9 + 0.18 * Math.cos(t * 11.0), s);
      }
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE) {
    const stageRatio = stateObj.solved || stateObj.state === 'open'
      ? 1.0
      : Math.min(1.0, (Number(stateObj.hydraulicPressureStage) || 0) / Math.max(1, Number(stateObj.def?.requiredPressureStages) || 3));
    if (mesh.userData.bridgeDeckPivot) {
      const targetY = -1.15 * (1.0 - stageRatio);
      mesh.userData.bridgeDeckPivot.position.y += (targetY - mesh.userData.bridgeDeckPivot.position.y) * lerpRate;
    }
    if (mesh.userData.gearWheelA && mesh.userData.gearWheelB) {
      const targetRot = stageRatio * Math.PI * 2.0;
      mesh.userData.gearWheelA.rotation.z += (targetRot - mesh.userData.gearWheelA.rotation.z) * lerpRate;
      mesh.userData.gearWheelB.rotation.z = -mesh.userData.gearWheelA.rotation.z;
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.COLLAPSING_FALSE_BRICK_PITFALL && mesh.userData.falseBrickSlabPivot) {
    const lid = mesh.userData.falseBrickSlabPivot;
    if (disarmed) {
      lid.visible = true;
      lid.rotation.x = 0;
      lid.position.y = 0.02;
      stateObj.hazardWindowOpen = false;
      return { hazardWindowOpen: false };
    }
    if (stateObj.state === 'triggered') {
      lid.rotation.x += (-Math.PI * 0.46 - lid.rotation.x) * lerpRate;
      lid.position.y += (-0.42 - lid.position.y) * lerpRate;
    }
    stateObj.hazardWindowOpen = true;
    return { hazardWindowOpen: true };
  }

  if (stateObj.type === MECHANISM_TYPES.NECROTIC_SOUL_SIPHON_TOTEM_PILLAR && mesh.userData.totemSoulCore) {
    const core = mesh.userData.totemSoulCore;
    if (disarmed || stateObj.solved) {
      core.visible = false;
      stateObj.hazardWindowOpen = false;
      return { hazardWindowOpen: false };
    }
    const period = Math.max(1.6, Number(stateObj.def?.cyclePeriodSec) || 3.4);
    const ratio = (((t % period) + period) % period) / period;
    const pulsing = ratio < (Number(stateObj.def?.activeDutyRatio) || 0.55);
    core.visible = true;
    core.rotation.y += dt * (pulsing ? 2.6 : 0.8);
    const pulseScale = pulsing ? 1.12 + 0.12 * Math.sin(t * 14.0) : 0.86;
    core.scale.setScalar(pulseScale);
    stateObj.hazardWindowOpen = pulsing;
    return { hazardWindowOpen: pulsing };
  }

  if (stateObj.type === MECHANISM_TYPES.MAGMA_GEYSER_PRESSURE_VALVE) {
    const plume = mesh.userData.magmaPlumeGroup;
    const wheel = mesh.userData.valveWheelPivot;
    if (disarmed || stateObj.solved) {
      if (plume) plume.visible = false;
      if (wheel) wheel.rotation.z += (Math.PI * 1.5 - wheel.rotation.z) * lerpRate;
      stateObj.hazardWindowOpen = false;
      return { hazardWindowOpen: false };
    }
    const period = Math.max(1.8, Number(stateObj.def?.cyclePeriodSec) || 3.8);
    const ratio = (((t % period) + period) % period) / period;
    const erupting = ratio >= 0.48 && ratio <= 0.90;
    if (plume) {
      plume.visible = erupting;
      if (erupting) {
        plume.scale.set(
          0.95 + 0.14 * Math.sin(t * 22.0),
          0.90 + 0.18 * Math.cos(t * 18.0),
          0.95 + 0.14 * Math.cos(t * 20.0)
        );
      }
    }
    stateObj.hazardWindowOpen = erupting;
    return { hazardWindowOpen: erupting };
  }

  if (stateObj.type === MECHANISM_TYPES.PORTCULLIS_SLAM_GATE && mesh.userData.portcullisGratePivot) {
    const targetY = stateObj.state === 'closed' || stateObj.state === 'locked' ? 0.0 : 2.55;
    mesh.userData.portcullisGratePivot.position.y +=
      (targetY - mesh.userData.portcullisGratePivot.position.y) * Math.min(1, dt * 12);
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE) {
    const solved = Boolean(stateObj.solved || stateObj.disarmed);
    if (mesh.userData.genuineChestLidPivot) {
      const targetRealRot = solved ? -0.95 : 0.0;
      mesh.userData.genuineChestLidPivot.rotation.x +=
        (targetRealRot - mesh.userData.genuineChestLidPivot.rotation.x) * lerpRate;
    }
    if (mesh.userData.mimicChestLidPivot) {
      const breath = solved ? -0.06 : -Math.max(0, Math.sin(t * 2.5)) * 0.14;
      const snap = stateObj.state === 'triggered' && !solved ? -0.78 : breath;
      mesh.userData.mimicChestLidPivot.rotation.x +=
        (snap - mesh.userData.mimicChestLidPivot.rotation.x) * lerpRate;
    }
    if (mesh.userData.ironPitonWedge) {
      mesh.userData.ironPitonWedge.visible = Boolean(stateObj.mimicPinnedWithPiton || solved);
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER) {
    const pacified = Boolean(stateObj.solved || stateObj.disarmed);
    if (mesh.userData.wormwoodSmokePlumeGroup) {
      mesh.userData.wormwoodSmokePlumeGroup.visible = Boolean(pacified || stateObj.wormwoodLit);
      if (mesh.userData.wormwoodSmokePlumeGroup.visible) {
        mesh.userData.wormwoodSmokePlumeGroup.rotation.y += dt * 1.1;
      }
    }
    if (mesh.userData.livingArmorStandPivot) {
      const targetY = (pacified ? 0.6 : 2.0) * MECHANISM_VOXEL_SIZE;
      const targetRotX = pacified ? 0.24 : Math.sin(t * 1.8) * 0.04;
      mesh.userData.livingArmorStandPivot.position.y +=
        (targetY - mesh.userData.livingArmorStandPivot.position.y) * lerpRate;
      mesh.userData.livingArmorStandPivot.rotation.x +=
        (targetRotX - mesh.userData.livingArmorStandPivot.rotation.x) * lerpRate;
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR && mesh.userData.mushroomBridgeClusterPivot) {
    const bridged = Boolean(stateObj.solved || stateObj.state === 'open');
    const targetY = (bridged ? 1.0 : -5.5) * MECHANISM_VOXEL_SIZE + (bridged ? Math.sin(t * 2.4) * 0.015 : 0);
    mesh.userData.mushroomBridgeClusterPivot.position.y +=
      (targetY - mesh.userData.mushroomBridgeClusterPivot.position.y) * lerpRate;
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK) {
    const drained = Boolean(stateObj.solved || stateObj.state === 'open');
    if (mesh.userData.canalWaterwheelPivot) {
      mesh.userData.canalWaterwheelPivot.rotation.x += dt * (drained ? 2.6 : 0.45);
    }
    if (mesh.userData.canalWaterSurfaceGroup) {
      const targetY = (drained ? -4.5 : 2.5) * MECHANISM_VOXEL_SIZE;
      mesh.userData.canalWaterSurfaceGroup.position.y +=
        (targetY - mesh.userData.canalWaterSurfaceGroup.position.y) * lerpRate;
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED && mesh.userData.mandrakeKingPivot) {
    const harvested = Boolean(stateObj.solved || stateObj.disarmed);
    const targetY = (harvested ? 9.5 : 4.0) * MECHANISM_VOXEL_SIZE;
    mesh.userData.mandrakeKingPivot.position.y +=
      (targetY - mesh.userData.mandrakeKingPivot.position.y) * lerpRate;
    mesh.userData.mandrakeKingPivot.rotation.z = harvested ? 0 : Math.sin(t * 2.8) * 0.06;
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL) {
    const opened = Boolean(stateObj.solved || stateObj.state === 'open');
    if (mesh.userData.cleanerLeftPanelPivot && mesh.userData.cleanerRightPanelPivot) {
      const targetLeftX = (opened ? -8.5 : 0.0) * MECHANISM_VOXEL_SIZE;
      const targetRightX = (opened ? 8.5 : 0.0) * MECHANISM_VOXEL_SIZE;
      mesh.userData.cleanerLeftPanelPivot.position.x +=
        (targetLeftX - mesh.userData.cleanerLeftPanelPivot.position.x) * lerpRate;
      mesh.userData.cleanerRightPanelPivot.position.x +=
        (targetRightX - mesh.userData.cleanerRightPanelPivot.position.x) * lerpRate;
    }
    if (mesh.userData.seventhColKeystonePivot) {
      const targetKeyY = (opened ? 18.5 : 15.0) * MECHANISM_VOXEL_SIZE;
      mesh.userData.seventhColKeystonePivot.position.y +=
        (targetKeyY - mesh.userData.seventhColKeystonePivot.position.y) * lerpRate;
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION) {
    const lit = Boolean(stateObj.hearthFireLit || stateObj.solved);
    if (mesh.userData.hearthFireEmbersGroup) {
      mesh.userData.hearthFireEmbersGroup.visible = lit;
      if (lit) {
        const s = 0.92 + 0.12 * Math.sin(t * 8.5);
        mesh.userData.hearthFireEmbersGroup.scale.set(s, 0.9 + 0.16 * Math.cos(t * 10.2), s);
      }
    }
    if (mesh.userData.ironStewpotPivot) {
      mesh.userData.ironStewpotPivot.rotation.z = Math.sin(t * (lit ? 3.0 : 1.1)) * (lit ? 0.06 : 0.015);
    }
    return { hazardWindowOpen: false };
  }

  if (stateObj.type === MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL) {
    const solved = Boolean(stateObj.solved);
    if (mesh.userData.outerAstrolabeRingPivot) {
      const targetZ = solved ? Math.PI / 6 : t * 0.45;
      mesh.userData.outerAstrolabeRingPivot.rotation.z +=
        (targetZ - mesh.userData.outerAstrolabeRingPivot.rotation.z) * lerpRate;
    }
    if (mesh.userData.innerHexagramCorePivot) {
      const targetY = solved ? Math.PI / 3 : -t * 0.7;
      mesh.userData.innerHexagramCorePivot.rotation.y +=
        (targetY - mesh.userData.innerHexagramCorePivot.rotation.y) * lerpRate;
    }
    if (mesh.userData.secretCofferDrawerPivot) {
      const targetZ = (solved ? 8.2 : 4.0) * MECHANISM_VOXEL_SIZE;
      mesh.userData.secretCofferDrawerPivot.position.z +=
        (targetZ - mesh.userData.secretCofferDrawerPivot.position.z) * lerpRate;
    }
    return { hazardWindowOpen: false };
  }

  return { hazardWindowOpen: false };
}

function clampWeightDiff(d) {
  return Math.max(-55, Math.min(55, Number(d) || 0));
}

/* ============================================================================
 * 4. DungeonMechanismController — Live Puzzle, Secret Wall, Trap & Winch Engine
 * ========================================================================== */

function distXZ(a, b) {
  return Math.hypot((Number(a?.x) || 0) - (Number(b?.x) || 0), (Number(a?.z) || 0) - (Number(b?.z) || 0));
}

export class DungeonMechanismController {
  /**
   * @param {object} [options]
   * @param {Array<object>} [options.mechanisms] Defaults to DUNGEON_PUZZLES_AND_MECHANISMS (18 items)
   * @param {THREE.Object3D|null} [options.scene] Optional Three.js scene/group to attach 3D meshes
   * @param {object|null} [options.materials] Shared PBR/Emissive materials
   * @param {Function|null} [options.onEvent] Optional callback `(eventPayload) => void`
   */
  constructor({
    mechanisms = DUNGEON_PUZZLES_AND_MECHANISMS,
    scene = null,
    materials = null,
    onEvent = null,
  } = {}) {
    this.materials = materials;
    this.onEvent = typeof onEvent === 'function' ? onEvent : null;
    this.states = new Map();
    this.meshes = new Map();
    this.worldFlags = new Set();
    this._elapsedSec = 0;

    for (const def of mechanisms) {
      this.states.set(def.id, this._createInitialState(def));
    }

    if (scene && typeof scene.add === 'function') {
      this.spawnAllMeshes(scene, materials);
    }
  }

  _createInitialState(def) {
    const isWinchOrGate =
      def.type === MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE ||
      def.type === MECHANISM_TYPES.PORTCULLIS_SLAM_GATE ||
      def.type === MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS ||
      def.type === MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE ||
      def.type === MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR ||
      def.type === MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK ||
      def.type === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL;
    const isTrap = isTrapMechanismType(def.type);

    return {
      id: def.id,
      type: def.type,
      name: def.name,
      categoryLabel: def.categoryLabel,
      settlementId: def.settlementId,
      worldPos: { ...(def.worldPos || { x: 0, y: 0, z: 0 }) },
      yaw: Number(def.yaw) || 0,
      def,
      state: isWinchOrGate
        ? def.initialState || 'closed'
        : isTrap
          ? 'armed'
          : def.initialState || 'intact',
      dialIndex: Number(def.initialDialIndex ?? 0) & 3,
      targetDialIndex: Number(def.targetDialIndex ?? 1) & 3,
      solved: false,
      shattered: false,
      spotted: false,
      disarmed: false,
      evadedByActorIds: new Set(),
      hazardWindowOpen: true,
      _dartAnimTimer: 0,
      triggeredCount: 0,
      hp: Number(def.maxHp ?? 20),
      maxHp: Number(def.maxHp ?? 20),
      passable:
        def.type === MECHANISM_TYPES.CRACKED_SECRET_WALL
          ? false
          : isWinchOrGate
            ? def.initialState === 'open'
            : true,
      leftWeightKg: Number(def.initialLeftWeightKg ?? 25),
      rightWeightKg: Number(def.initialRightWeightKg ?? 60),
      ignitedElements: [],
      hydraulicPressureStage: def.initialState === 'open' ? Number(def.requiredPressureStages ?? 3) : 0,
      ancientRelicClaimed: false,
      resolutionMethod: null,
      mimicSpotted: false,
      mimicPinnedWithPiton: false,
      wormwoodLit: false,
      mandrakeAsleep: false,
      earmuffsEquipped: false,
      cleanerSwarmAlertCount: 0,
      hearthFireLit: false,
      hearthMealsCooked: 0,
      mantelpieceJournalClaimed: false,
      astrolabeRingAngles: [0, 0, 0],
      harvestedIngredients: [],
      targetDrumAngle: 0,
      mesh: null,
    };
  }

  /**
   * Dynamically registers a procedural labyrinth trap, prism pillar, secret wall, or ambush gate.
   */
  registerDynamicMechanism(def, { parentGroup = null, materials = this.materials } = {}) {
    if (!def || !def.id) return null;
    const st = this._createInitialState(def);
    this.states.set(def.id, st);
    let mesh = null;
    if (parentGroup && typeof parentGroup.add === 'function') {
      mesh = buildMechanism3DMesh(def, materials);
      this.meshes.set(def.id, mesh);
      st.mesh = mesh;
      parentGroup.add(mesh);
      this._syncMeshVisualState(st);
    }
    return { state: st, mesh };
  }

  /**
   * Removes dynamically spawned procedural labyrinth mechanisms by ID prefix when changing floors/exiting.
   */
  unregisterDynamicMechanismsByPrefix(idPrefix) {
    let removed = 0;
    for (const [id, st] of Array.from(this.states.entries())) {
      if (String(id).startsWith(idPrefix)) {
        const mesh = this.meshes.get(id);
        if (mesh && mesh.parent) {
          mesh.parent.remove(mesh);
        }
        if (st) st.mesh = null;
        this.meshes.delete(id);
        this.states.delete(id);
        removed++;
      }
    }
    return removed;
  }

  _emit(eventType, stateObj, details = {}) {
    const payload = {
      eventType,
      mechanismId: stateObj.id,
      mechanismName: stateObj.name,
      mechanismType: stateObj.type,
      settlementId: stateObj.settlementId,
      state: stateObj.state,
      ...details,
    };
    if (this.onEvent) this.onEvent(payload);
    return payload;
  }

  _applyRewardFlag(stateObj) {
    const reward = stateObj.def.unlocksReward;
    if (reward && reward.flag) {
      this.worldFlags.add(reward.flag);
    }
    if (Array.isArray(stateObj.def.sagaUnlockFlags)) {
      for (const fl of stateObj.def.sagaUnlockFlags) {
        if (fl) this.worldFlags.add(fl);
      }
    }
    return reward || null;
  }

  getMechanismState(mechId) {
    return this.states.get(mechId) || null;
  }

  getAllStates() {
    return Array.from(this.states.values());
  }

  getMechanismsBySettlement(settlementId) {
    const out = [];
    for (const st of this.states.values()) {
      if (st.settlementId === settlementId) out.push(st);
    }
    return out;
  }

  getMechanismsNear(pos, radiusM = 10.0) {
    const out = [];
    for (const st of this.states.values()) {
      const d = distXZ(pos, st.worldPos);
      if (d <= radiusM) out.push({ state: st, distance: d });
    }
    out.sort((a, b) => a.distance - b.distance);
    return out.map((e) => e.state);
  }

  spawnAllMeshes(parentGroup, materials = this.materials) {
    const created = [];
    for (const st of this.states.values()) {
      let mesh = this.meshes.get(st.id);
      if (!mesh) {
        mesh = buildMechanism3DMesh(st.def, materials);
        this.meshes.set(st.id, mesh);
      }
      st.mesh = mesh;
      if (parentGroup && typeof parentGroup.add === 'function') {
        parentGroup.add(mesh);
      }
      this._syncMeshVisualState(st);
      created.push(mesh);
    }
    return created;
  }

  spawnMeshesForSettlement(settlementId, parentGroup, materials = this.materials) {
    const list = this.getMechanismsBySettlement(settlementId);
    const created = [];
    for (const st of list) {
      let mesh = this.meshes.get(st.id);
      if (!mesh) {
        mesh = buildMechanism3DMesh(st.def, materials);
        this.meshes.set(st.id, mesh);
      }
      st.mesh = mesh;
      if (parentGroup && typeof parentGroup.add === 'function') {
        parentGroup.add(mesh);
      }
      this._syncMeshVisualState(st);
      created.push(mesh);
    }
    return created;
  }

  _syncMeshVisualState(st) {
    const mesh = this.meshes.get(st.id);
    if (!mesh) return;

    if (
      (st.type === MECHANISM_TYPES.CONSTELLATION_DIAL ||
        st.type === MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR) &&
      mesh.userData.dialRing
    ) {
      mesh.userData.dialRing.rotation.y = -st.dialIndex * (Math.PI * 0.5);
    } else if (st.type === MECHANISM_TYPES.CRACKED_SECRET_WALL) {
      if (mesh.userData.intactWall) mesh.userData.intactWall.visible = !st.shattered;
      if (mesh.userData.rubblePile) mesh.userData.rubblePile.visible = st.shattered;
    } else if (
      (st.type === MECHANISM_TYPES.GARGOYLE_PRESSURE_TRAP ||
        st.type === MECHANISM_TYPES.PRESSURE_POISON_DART_WALL) &&
      mesh.userData.pressurePlate
    ) {
      const armedY = mesh.userData.plateArmedY ?? MECHANISM_VOXEL_SIZE;
      const depressedY = mesh.userData.plateDepressedY ?? MECHANISM_VOXEL_SIZE * 0.25;
      mesh.userData.pressurePlate.position.y = st.disarmed || st.state === 'triggered' ? depressedY : armedY;
    } else if (st.type === MECHANISM_TYPES.SPIKE_FLIP_SLAB && mesh.userData.spikeClusterPivot) {
      mesh.userData.spikeClusterPivot.position.y = mesh.userData.spikeBaseY ?? MECHANISM_VOXEL_SIZE;
      if (st.disarmed) mesh.userData.spikeClusterPivot.scale.y = 0.10;
    } else if (st.type === MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE && mesh.userData.winchDrum) {
      mesh.userData.winchDrum.rotation.x = st.state === 'open' ? Math.PI * 1.25 : 0.0;
    } else if (st.type === MECHANISM_TYPES.ARCANE_LASER_BARRIER && mesh.userData.laserBeamsGroup) {
      if (st.disarmed) mesh.userData.laserBeamsGroup.visible = false;
    } else if (st.type === MECHANISM_TYPES.DRAGON_MAW_FLAME_RELIEF && mesh.userData.flameJetGroup) {
      if (st.disarmed) mesh.userData.flameJetGroup.visible = false;
    } else if (st.type === MECHANISM_TYPES.PORTCULLIS_SLAM_GATE && mesh.userData.portcullisGratePivot) {
      mesh.userData.portcullisGratePivot.position.y = st.state === 'closed' || st.state === 'locked' ? 0.0 : 2.55;
    } else if (st.type === MECHANISM_TYPES.ANTI_CRYSTAL_OBELISK && mesh.userData.crystalCorePivot) {
      mesh.userData.crystalCorePivot.visible = !st.shattered && !st.solved;
    } else if (st.type === MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY) {
      if (mesh.userData.mirrorTurretPivot) {
        mesh.userData.mirrorTurretPivot.rotation.y = -st.dialIndex * (Math.PI * 0.5);
      }
      if (mesh.userData.secretStoneDoorPivot) {
        mesh.userData.secretStoneDoorPivot.position.y = st.solved ? -2.45 : 0.0;
      }
    } else if (st.type === MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS) {
      if (mesh.userData.portcullisGratePivot) {
        mesh.userData.portcullisGratePivot.position.y = st.solved || st.state === 'open' ? 2.45 : 0.0;
      }
    } else if (st.type === MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE && mesh.userData.elementFlamePivots) {
      const lit = new Set(st.ignitedElements || []);
      for (const [elId, fl] of Object.entries(mesh.userData.elementFlamePivots)) {
        fl.visible = Boolean(st.solved || lit.has(elId));
      }
    } else if (st.type === MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE && mesh.userData.bridgeDeckPivot) {
      const req = Math.max(1, Number(st.def?.requiredPressureStages) || 3);
      const ratio = st.solved || st.state === 'open' ? 1.0 : Math.min(1.0, (st.hydraulicPressureStage || 0) / req);
      mesh.userData.bridgeDeckPivot.position.y = -1.15 * (1.0 - ratio);
    } else if (st.type === MECHANISM_TYPES.COLLAPSING_FALSE_BRICK_PITFALL && mesh.userData.falseBrickSlabPivot) {
      if (st.disarmed) {
        mesh.userData.falseBrickSlabPivot.rotation.x = 0;
        mesh.userData.falseBrickSlabPivot.position.y = 0.02;
      } else if (st.state === 'triggered') {
        mesh.userData.falseBrickSlabPivot.rotation.x = -Math.PI * 0.46;
        mesh.userData.falseBrickSlabPivot.position.y = -0.42;
      }
    } else if (st.type === MECHANISM_TYPES.NECROTIC_SOUL_SIPHON_TOTEM_PILLAR && mesh.userData.totemSoulCore) {
      mesh.userData.totemSoulCore.visible = !(st.disarmed || st.solved);
    } else if (st.type === MECHANISM_TYPES.MAGMA_GEYSER_PRESSURE_VALVE && mesh.userData.magmaPlumeGroup) {
      if (st.disarmed || st.solved) mesh.userData.magmaPlumeGroup.visible = false;
    } else if (st.type === MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE) {
      if (mesh.userData.genuineChestLidPivot) {
        mesh.userData.genuineChestLidPivot.rotation.x = st.solved ? -0.95 : 0;
      }
      if (mesh.userData.ironPitonWedge) {
        mesh.userData.ironPitonWedge.visible = Boolean(st.mimicPinnedWithPiton || st.solved);
      }
    } else if (st.type === MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER) {
      if (mesh.userData.wormwoodSmokePlumeGroup) {
        mesh.userData.wormwoodSmokePlumeGroup.visible = Boolean(st.wormwoodLit || st.solved);
      }
      if (mesh.userData.livingArmorStandPivot && st.solved) {
        mesh.userData.livingArmorStandPivot.position.y = 0.6 * MECHANISM_VOXEL_SIZE;
        mesh.userData.livingArmorStandPivot.rotation.x = 0.24;
      }
    } else if (st.type === MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR && mesh.userData.mushroomBridgeClusterPivot) {
      mesh.userData.mushroomBridgeClusterPivot.position.y = (st.solved || st.state === 'open' ? 1.0 : -5.5) * MECHANISM_VOXEL_SIZE;
    } else if (st.type === MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK && mesh.userData.canalWaterSurfaceGroup) {
      mesh.userData.canalWaterSurfaceGroup.position.y = (st.solved || st.state === 'open' ? -4.5 : 2.5) * MECHANISM_VOXEL_SIZE;
    } else if (st.type === MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED && mesh.userData.mandrakeKingPivot) {
      mesh.userData.mandrakeKingPivot.position.y = (st.solved ? 9.5 : 4.0) * MECHANISM_VOXEL_SIZE;
    } else if (st.type === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL) {
      const opened = Boolean(st.solved || st.state === 'open');
      if (mesh.userData.cleanerLeftPanelPivot) mesh.userData.cleanerLeftPanelPivot.position.x = (opened ? -8.5 : 0) * MECHANISM_VOXEL_SIZE;
      if (mesh.userData.cleanerRightPanelPivot) mesh.userData.cleanerRightPanelPivot.position.x = (opened ? 8.5 : 0) * MECHANISM_VOXEL_SIZE;
      if (mesh.userData.seventhColKeystonePivot) mesh.userData.seventhColKeystonePivot.position.y = (opened ? 18.5 : 15.0) * MECHANISM_VOXEL_SIZE;
    } else if (st.type === MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION && mesh.userData.hearthFireEmbersGroup) {
      mesh.userData.hearthFireEmbersGroup.visible = Boolean(st.hearthFireLit || st.solved);
    } else if (st.type === MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL && mesh.userData.secretCofferDrawerPivot) {
      mesh.userData.secretCofferDrawerPivot.position.z = (st.solved ? 8.2 : 4.0) * MECHANISM_VOXEL_SIZE;
    }
  }

  /* ------------------------------------------------------------------------
   * A. Arcane Constellation Dial Pillars & V11 Light Refraction Prisms
   * ---------------------------------------------------------------------- */

  rotateConstellationDial(mechId, actor = null, step = 1) {
    const st = this.states.get(mechId);
    const isDialOrPrism =
      st &&
      (st.type === MECHANISM_TYPES.CONSTELLATION_DIAL ||
        st.type === MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR ||
        st.type === MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY);
    if (!isDialOrPrism) {
      return { ok: false, reason: '目标并非符文石柱转盘或折射棱镜台。' };
    }
    if (st.solved) {
      return { ok: true, solved: true, dialIndex: st.dialIndex, message: `${st.name}已锁定在正确星轨刻度。` };
    }

    st.dialIndex = (((st.dialIndex + step) % 4) + 4) % 4;
    const sym = CONSTELLATION_SYMBOLS[st.dialIndex];
    let reward = null;

    if (st.dialIndex === st.targetDialIndex) {
      st.solved = true;
      st.state = 'solved';
      st.passable = true;
      reward = this._applyRewardFlag(st);
    }
    this._syncMeshVisualState(st);

    const actorName = actor?.name || '队伍';
    const message = st.solved
      ? `${actorName} 将【${st.name}】转至「${sym.label}」，光束与星辰凹槽迸发共鸣辉光，暗门机关轰然开启！`
      : `${actorName} 拨动【${st.name}】，当前指向「${sym.label}」。`;

    this._emit(st.solved ? 'dial_solved' : 'dial_rotated', st, {
      dialIndex: st.dialIndex,
      symbol: sym,
      reward,
      message,
    });
    return { ok: true, solved: st.solved, dialIndex: st.dialIndex, symbol: sym, reward, message };
  }

  rotateRefractionPrism(mechId, actor = null, step = 1) {
    return this.rotateConstellationDial(mechId, actor, step);
  }

  solveConstellationDialByCheck(mechId, actor, rollerOptions = {}) {
    const st = this.states.get(mechId);
    const isDialOrPrism =
      st &&
      (st.type === MECHANISM_TYPES.CONSTELLATION_DIAL ||
        st.type === MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR ||
        st.type === MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY);
    if (!isDialOrPrism) {
      return { ok: false, reason: '目标并非符文石柱转盘或折射棱镜台。' };
    }
    const unit = actor || { name: '学者', level: 3, abilities: { INT: 14, WIS: 12 }, skillProficiencies: [st.def.solveSkill] };
    const check = rollSkillCheck(unit, st.def.solveSkill || '奥术', st.def.solveDC || 13, rollerOptions);

    if (check.success) {
      st.dialIndex = st.targetDialIndex;
      st.solved = true;
      st.state = 'solved';
      st.passable = true;
      const sym = CONSTELLATION_SYMBOLS[st.dialIndex];
      const reward = this._applyRewardFlag(st);
      this._syncMeshVisualState(st);
      const message = `${check.formattedHeader} ${check.summary} —— 精准破译相位，将【${st.name}】拨至「${sym.label}」解开封印！`;
      this._emit('dial_solved', st, { check, symbol: sym, reward, message });
      return { ok: true, solved: true, checkResult: check, symbol: sym, reward, message };
    }

    const message = `${check.formattedHeader} ${check.summary} —— 未能参透折射相位，石环发出沉闷摩擦声。`;
    this._emit('dial_check_failed', st, { check, message });
    return { ok: true, solved: false, checkResult: check, message };
  }

  /* ------------------------------------------------------------------------
   * B. Cracked Masonry Secret Walls (`可轰塌裂隙暗墙`)
   * ---------------------------------------------------------------------- */

  applySpellOrDamageToWall(mechId, spellOrActionId, actor = null, damageAmount = 0, damageType = null) {
    const st = this.states.get(mechId);
    if (!st || st.type !== MECHANISM_TYPES.CRACKED_SECRET_WALL) {
      return { ok: false, shattered: false, reason: '目标并非可轰塌裂隙暗墙。' };
    }
    if (st.shattered) {
      return { ok: true, shattered: true, message: `${st.name}已经坍塌贯通。` };
    }

    const normSpell = String(spellOrActionId || '').toLowerCase();
    const isSignatureShatterSpell = WALL_SHATTER_SPELLS.includes(normSpell);
    const isHeavyBlastType = ['Thunder', 'Force', 'Fire', 'Bludgeoning'].includes(damageType);

    if (isSignatureShatterSpell) {
      st.hp = 0;
    } else if (isHeavyBlastType && damageAmount > 0) {
      st.hp = Math.max(0, st.hp - damageAmount);
    }

    if (st.hp <= 0 || isSignatureShatterSpell) {
      st.hp = 0;
      st.shattered = true;
      st.state = 'shattered';
      st.passable = true;
      const reward = this._applyRewardFlag(st);
      this._syncMeshVisualState(st);
      const actorName = actor?.name || '施法者';
      const message = `${actorName} 以《${spellOrActionId}》轰中【${st.name}】，龟裂石砖轰然炸塌，露出隐藏密室！`;
      this._emit('wall_shattered', st, { cause: spellOrActionId, reward, message });
      return { ok: true, shattered: true, reward, message };
    }

    return {
      ok: true,
      shattered: false,
      remainingHp: st.hp,
      message: `【${st.name}】受创震落灰尘（剩余结构值 ${st.hp}/${st.maxHp}），需粉碎音波、雷鸣波、火球术或 [运动 14] 方可彻底轰塌。`,
    };
  }

  handleAoESpellImpact(impactPos, radiusM = 4.0, spellId = '', actor = null) {
    const normSpell = String(spellId || '').toLowerCase();
    if (!WALL_SHATTER_SPELLS.includes(normSpell)) return [];
    const results = [];
    for (const st of this.states.values()) {
      if (st.type === MECHANISM_TYPES.CRACKED_SECRET_WALL && !st.shattered) {
        if (distXZ(impactPos, st.worldPos) <= radiusM + 1.5) {
          results.push(this.applySpellOrDamageToWall(st.id, normSpell, actor));
        }
      }
    }
    return results;
  }

  attemptForceBreachWall(mechId, actor, rollerOptions = {}) {
    const st = this.states.get(mechId);
    if (!st || st.type !== MECHANISM_TYPES.CRACKED_SECRET_WALL) {
      return { ok: false, shattered: false, reason: '目标并非可轰塌裂隙暗墙。' };
    }
    if (st.shattered) {
      return { ok: true, shattered: true, message: `${st.name}已被撞塌。` };
    }

    const dc = Number(st.def.athleticsDC ?? 14);
    const unit = actor || { name: '破城者', level: 3, abilities: { STR: 16 }, skillProficiencies: ['运动'] };
    const check = rollSkillCheck(unit, '运动', dc, rollerOptions);

    if (check.success) {
      st.hp = 0;
      st.shattered = true;
      st.state = 'shattered';
      st.passable = true;
      const reward = this._applyRewardFlag(st);
      this._syncMeshVisualState(st);
      const message = `${check.formattedHeader} ${check.summary} —— 承重楔石应声崩碎，【${st.name}】轰然倒塌！`;
      this._emit('wall_shattered', st, { cause: 'athletics_check', check, reward, message });
      return { ok: true, shattered: true, checkResult: check, reward, message };
    }

    const message = `${check.formattedHeader} ${check.summary} —— 暗墙纹丝不动，也可尝试施放《粉碎音波》《雷鸣波》或《火球术》直接轰开。`;
    this._emit('wall_breach_failed', st, { check, message });
    return { ok: true, shattered: false, checkResult: check, message };
  }

  /* ------------------------------------------------------------------------
   * C. Gargoyle Pressure Traps & V11 Labyrinth Gauntlet Traps
   *    (Spot via [察觉], Disarm via [巧手], Jump-Evade via [特技/运动]!)
   * ---------------------------------------------------------------------- */

  scanTrapsWithPerception(actor, maxRangeM = 8.0, rollerOptions = {}) {
    const unit = actor || { name: '斥候', level: 3, abilities: { WIS: 14 }, skillProficiencies: ['察觉'], position: { x: 0, z: 0 } };
    const pos = unit.position || { x: 0, z: 0 };
    const NewlySpotted = [];

    for (const st of this.states.values()) {
      if (!isTrapMechanismType(st.type) || st.spotted || st.disarmed) continue;
      if (distXZ(pos, st.worldPos) > maxRangeM) continue;

      const dc = Number(st.def.spotDC ?? 13);
      const check = rollSkillCheck(unit, '察觉', dc, rollerOptions);
      if (check.total >= dc || check.success) {
        st.spotted = true;
        const message = `${check.formattedHeader} ${unit.name} 识破了机关陷阱：【${st.name}】！可用 [巧手 ${st.def.disarmDC || 13}] 解除或跳跃闪避。`;
        this._emit('trap_spotted', st, { check, message });
        NewlySpotted.push({ mechanismId: st.id, checkResult: check, message });
      }
    }
    return NewlySpotted;
  }

  attemptDisarmTrap(mechId, actor, rollerOptions = {}) {
    const st = this.states.get(mechId);
    if (!st || !isTrapMechanismType(st.type)) {
      return { ok: false, disarmed: false, reason: '目标并非可拆除的机关陷阱。' };
    }
    if (st.disarmed) {
      return { ok: true, disarmed: true, message: `${st.name}已被安全拆除。` };
    }

    st.spotted = true;
    const dc = Number(st.def.disarmDC ?? 13);
    const unit = actor || { name: '游荡者', level: 3, abilities: { DEX: 16 }, skillProficiencies: ['巧手'], hp: 24, maxHp: 24 };
    const check = rollSkillCheck(unit, '巧手', dc, rollerOptions);

    if (check.success) {
      st.disarmed = true;
      st.state = 'disarmed';
      st.hazardWindowOpen = false;
      st.passable = true;
      const reward = this._applyRewardFlag(st);
      this._syncMeshVisualState(st);
      const message = `${check.formattedHeader} ${check.summary} —— 卡死传动铜簧并切断引信，成功拆除了【${st.name}】！`;
      this._emit('trap_disarmed', st, { check, reward, message });
      return { ok: true, disarmed: true, triggered: false, checkResult: check, reward, message };
    }

    if (check.isFumble || check.total <= dc - 5) {
      const trig = this._fireTrapHazard(st, unit, rollerOptions.roller);
      const message = `${check.formattedHeader} ${check.summary} —— 撬针滑脱误触机关！${trig.message}`;
      return { ok: true, disarmed: false, triggered: true, checkResult: check, triggerOutcome: trig, message };
    }

    const message = `${check.formattedHeader} ${check.summary} —— 簧片依旧紧绷，尚未拆开但未误触机关。`;
    this._emit('trap_disarm_failed', st, { check, message });
    return { ok: true, disarmed: false, triggered: false, checkResult: check, message };
  }

  /**
   * V11 Jump / Tumble Evasion across Pendulum Axes, Spike Flip Slabs, Laser Barriers & Flame Jets!
   */
  attemptJumpEvadeTrap(mechId, actor, rollerOptions = {}) {
    const st = this.states.get(mechId);
    if (!st || !isTrapMechanismType(st.type)) {
      return { ok: false, evaded: false, reason: '目标并非可跳跃闪避的机关陷阱。' };
    }
    if (st.disarmed) {
      return { ok: true, evaded: true, triggered: false, message: `${st.name}已处于解除状态，可直接安全通过。` };
    }

    const skill = st.def.jumpSkill || '特技';
    const dc = Number(st.def.jumpEvadeDC ?? st.def.saveDC ?? 12);
    const unit = actor || { id: 'jumper', name: '冒险者', level: 3, abilities: { STR: 14, DEX: 16 }, skillProficiencies: [skill], hp: 28, maxHp: 28 };
    const check = rollSkillCheck(unit, skill, dc, rollerOptions);

    if (check.success) {
      if (unit.id) st.evadedByActorIds.add(unit.id);
      const message = `${check.formattedHeader} ${check.summary} —— ${unit.name} 抓准【${st.name}】的摆动间隙腾空翻跃，毫发无伤地掠过杀伤区！`;
      this._emit('trap_jump_evaded', st, { actorId: unit.id, check, message });
      return { ok: true, evaded: true, triggered: false, checkResult: check, message };
    }

    const trig = this._fireTrapHazard(st, unit, rollerOptions.roller);
    const message = `${check.formattedHeader} ${check.summary} —— 起跳时机稍慢半拍，被【${st.name}】擦中！${trig.message}`;
    return { ok: true, evaded: false, triggered: true, checkResult: check, triggerOutcome: trig, message };
  }

  evaluateMovementStep(unit, nextPos, { roller = new DiceRoller() } = {}) {
    const p = nextPos || unit?.position;
    if (!p) return { triggered: false };

    for (const st of this.states.values()) {
      if (!isTrapMechanismType(st.type)) continue;
      if (st.disarmed || st.state === 'disarmed') continue;
      if (unit?.id && st.evadedByActorIds?.has(unit.id)) continue;
      // Periodic traps only strike if their hazard window is currently open
      if (st.def.cyclePeriodSec > 0 && st.hazardWindowOpen === false) continue;

      const rad = Number(st.def.triggerRadiusM ?? 1.75);
      if (distXZ(p, st.worldPos) <= rad) {
        return this._fireTrapHazard(st, unit, roller);
      }
    }
    return { triggered: false };
  }

  _fireGargoyleTrap(st, targetUnit, roller = new DiceRoller()) {
    return this._fireTrapHazard(st, targetUnit, roller);
  }

  _fireTrapHazard(st, targetUnit, roller = new DiceRoller()) {
    st.spotted = true;
    st.triggeredCount += 1;
    st.state = 'triggered';
    if (st.type === MECHANISM_TYPES.PRESSURE_POISON_DART_WALL) {
      st._dartAnimTimer = 0.45;
    }
    this._syncMeshVisualState(st);

    const rawRoll = roller.rollFormula(st.def.damageDice || '2d6');
    const saveDC = Number(st.def.saveDC ?? 13);
    const saveAbility = st.def.saveAbility || 'DEX';
    const saveMod = targetUnit ? getSavingThrowBonus(targetUnit, saveAbility) : 0;
    const saveD20 = roller.rollD20({ modifier: saveMod });
    const saved = saveD20.isCrit ? true : saveD20.isFumble ? false : saveD20.total >= saveDC;
    const finalDamage = saved ? Math.max(1, Math.floor(rawRoll.total * 0.5)) : rawRoll.total;

    if (targetUnit && typeof targetUnit.hp === 'number') {
      targetUnit.hp = Math.max(0, targetUnit.hp - finalDamage);
    }
    let appliedCondition = null;
    if (!saved && st.def.appliesCondition && targetUnit && typeof targetUnit === 'object') {
      appliedCondition = st.def.appliesCondition;
      if (!Array.isArray(targetUnit.conditions)) targetUnit.conditions = [];
      if (!targetUnit.conditions.some((c) => (c?.id || c) === appliedCondition)) {
        targetUnit.conditions.push({ id: appliedCondition, turns: 2 });
      }
    }

    const victimName = targetUnit?.name || '闯入者';
    const message = `【${st.name}】骤然发动，迸发 ${st.def.damageType} 杀伤！${victimName} ${saveAbility}豁免 (${saveD20.natural}${formatSigned(saveMod)}=${saveD20.total} vs DC ${saveDC}) ${saved ? '成功减半' : '失败'}，承受 ${finalDamage} 点 ${st.def.damageType} 伤害！`;
    this._emit('trap_triggered', st, {
      damage: finalDamage,
      damageType: st.def.damageType,
      saved,
      appliedCondition,
      message,
    });
    return {
      triggered: true,
      mechanismId: st.id,
      damage: finalDamage,
      damageType: st.def.damageType,
      saved,
      appliedCondition,
      message,
    };
  }

  /* ------------------------------------------------------------------------
   * D. Winch Drawbridges, Floodgates & Portcullis Gates
   * ---------------------------------------------------------------------- */

  operateWinch(mechId, actor, { forceOpen = false, ...rollerOptions } = {}) {
    const st = this.states.get(mechId);
    const isGateOrWinch =
      st &&
      (st.type === MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE ||
        st.type === MECHANISM_TYPES.PORTCULLIS_SLAM_GATE);
    if (!isGateOrWinch) {
      return { ok: false, reason: '目标并非绞盘吊桥或精铁闸门。' };
    }

    const dc = Number(st.def.athleticsDC ?? 13);
    const unit = actor || { name: '战士', level: 3, abilities: { STR: 15 }, skillProficiencies: ['运动'] };
    let check = null;

    if (!forceOpen && (st.state === 'closed' || st.state === 'locked')) {
      check = rollSkillCheck(unit, '运动', dc, rollerOptions);
      if (!check.success) {
        const failMsg = `${check.formattedHeader} ${check.summary} —— 铁闸沉重咬死，未能升起【${st.name}】。`;
        this._emit('winch_failed', st, { check, message: failMsg });
        return { ok: true, toggled: false, state: st.state, checkResult: check, message: failMsg };
      }
    }

    st.state = st.state === 'open' ? 'closed' : 'open';
    st.passable = st.state === 'open';
    st.solved = st.state === 'open';
    const reward = st.state === 'open' ? this._applyRewardFlag(st) : null;
    this._syncMeshVisualState(st);

    const actionVerb = st.def.subKind === 'floodgate'
      ? (st.state === 'open' ? '拉起泄洪铁闸' : '放下泄洪铁闸')
      : (st.state === 'open' ? '升起精铁闸门贯通通路' : '落下精铁闸门');
    const headerPrefix = check ? `${check.formattedHeader} ${check.summary} —— ` : '';
    const message = `${headerPrefix}${unit.name} 操作【${st.name}】，成功${actionVerb}！`;

    this._emit('winch_toggled', st, {
      newState: st.state,
      bridgedFloorSpan: st.state === 'open' ? st.def.bridgedFloorSpan : null,
      check,
      reward,
      message,
    });

    return {
      ok: true,
      toggled: true,
      state: st.state,
      passable: st.passable,
      bridgedFloorSpan: st.state === 'open' ? st.def.bridgedFloorSpan : null,
      checkResult: check,
      reward,
      message,
    };
  }

  /* ------------------------------------------------------------------------
   * Unified Dispatcher, Frame Smooth Animator & Save/Load Serialization
   * ---------------------------------------------------------------------- */

  /* ------------------------------------------------------------------------
   * E. V17 Ten Physical Puzzles & Multi-Class / Clockwork Counterplay Engine
   *    - Rogue [巧手拆解] (attemptRogueSleightDisarm)
   *    - Mage [奥术破译] (attemptMageArcanaDecipher)
   *    - Warrior [力量卡死齿轮] (attemptWarriorStrengthJamGears)
   *    - Neutral Clockwork Survey Tool (useNeutralClockworkSurveyTool)
   * ---------------------------------------------------------------------- */

  _completeMechanismResolution(st, methodTag, message, extra = {}) {
    const isTrap = isTrapMechanismType(st.type);
    st.spotted = true;
    st.solved = true;
    st.passable = true;
    st.hazardWindowOpen = false;
    st.resolutionMethod = methodTag;
    if (isTrap) {
      st.disarmed = true;
      st.state = 'disarmed';
    } else if (st.type === MECHANISM_TYPES.CRACKED_SECRET_WALL) {
      st.hp = 0;
      st.shattered = true;
      st.state = 'shattered';
    } else if (
      st.type === MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS ||
      st.type === MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE ||
      st.type === MECHANISM_TYPES.PORTCULLIS_SLAM_GATE ||
      st.type === MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE ||
      st.type === MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR ||
      st.type === MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK ||
      st.type === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL
    ) {
      st.state = 'open';
      st.hydraulicPressureStage = Number(st.def?.requiredPressureStages ?? 3);
      const targetKg = Number(st.def?.targetBalanceKg ?? 60);
      st.leftWeightKg = targetKg;
      st.rightWeightKg = targetKg;
    } else if (st.type === MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE) {
      st.ignitedElements = [...(st.def?.targetSequence || ['wind', 'fire', 'water', 'earth'])];
      st.state = 'solved';
    } else {
      st.dialIndex = st.targetDialIndex;
      st.state = 'solved';
    }

    if (st.type === MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE) {
      st.mimicPinnedWithPiton = true;
    } else if (st.type === MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER) {
      st.wormwoodLit = true;
    } else if (st.type === MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED) {
      st.mandrakeAsleep = true;
    } else if (st.type === MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION) {
      st.hearthFireLit = true;
    } else if (st.type === MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL) {
      st.astrolabeRingAngles = [...(st.def?.targetRingAngles || [11, 4, 2])];
    }
    const ingredientDrops = Array.isArray(st.def?.monsterIngredientDrops)
      ? st.def.monsterIngredientDrops.map((d) => ({ ...d }))
      : [];
    if (ingredientDrops.length > 0 && st.harvestedIngredients.length === 0) {
      st.harvestedIngredients = ingredientDrops;
    }
    const keepsakeItem = st.def?.keepsakeItem || st.def?.mantelpieceJournalItem || null;
    const sagaThreadId = st.def?.sagaThreadId || null;
    const sagaUnlockedFlags = Array.isArray(st.def?.sagaUnlockFlags) ? [...st.def.sagaUnlockFlags] : [];
    const reward = !st.ancientRelicClaimed ? this._applyRewardFlag(st) : (st.def?.unlocksReward || null);
    st.ancientRelicClaimed = true;
    const ancientRelic = reward?.ancientRelic || null;
    this._syncMeshVisualState(st);

    const evtName = st.type === MECHANISM_TYPES.CRACKED_SECRET_WALL
      ? 'wall_shattered'
      : isTrap
        ? 'trap_disarmed'
        : 'puzzle_solved';
    if (
      st.type === MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY ||
      st.type === MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR ||
      st.type === MECHANISM_TYPES.CONSTELLATION_DIAL
    ) {
      this._emit('dial_solved', st, { methodTag, reward, ancientRelic, message, ...extra });
    }
    this._emit(evtName, st, { methodTag, reward, ancientRelic, message, ...extra });

    return {
      ok: true,
      solved: true,
      disarmed: Boolean(st.disarmed),
      shattered: Boolean(st.shattered),
      passable: true,
      state: st.state,
      methodTag,
      reward,
      ancientRelic,
      monsterIngredientDrops: st.harvestedIngredients,
      keepsakeItem,
      sagaThreadId,
      sagaUnlockedFlags,
      bridgedFloorSpan: st.def?.bridgedFloorSpan || null,
      revealedSecretDoorId: st.def?.revealedSecretDoorId || null,
      message,
      ...extra,
    };
  }

  rotateAstralBronzeMirror(mechId, actor = null, step = 1) {
    const res = this.rotateConstellationDial(mechId, actor, step);
    const st = this.states.get(mechId);
    if (res.ok && res.solved && st) {
      st.ancientRelicClaimed = true;
      return {
        ...res,
        passable: true,
        secretDoorOpened: true,
        ancientRelic: res.reward?.ancientRelic || null,
      };
    }
    return res;
  }

  adjustCounterweightPlates(mechId, actor = null, { leftWeightKg = null, rightWeightKg = null } = {}) {
    const st = this.states.get(mechId);
    if (!st || st.type !== MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS) {
      return { ok: false, reason: '目标并非配重双盘压板吊闸。' };
    }
    if (typeof leftWeightKg === 'number') st.leftWeightKg = Math.max(0, leftWeightKg);
    if (typeof rightWeightKg === 'number') st.rightWeightKg = Math.max(0, rightWeightKg);
    const tol = Number(st.def?.toleranceKg ?? 6);
    const diff = Math.abs(st.leftWeightKg - st.rightWeightKg);
    const minLoad = Math.min(st.leftWeightKg, st.rightWeightKg) >= 30;
    if (diff <= tol && minLoad) {
      const actorName = actor?.name || '冒险者';
      return this._completeMechanismResolution(
        st,
        'counterweight_balanced',
        `${actorName} 将左右青铜秤盘配平（左 ${st.leftWeightKg}kg / 右 ${st.rightWeightKg}kg），配重滑轮咬合解锁，【${st.name}】轰然升起！`,
        { leftWeightKg: st.leftWeightKg, rightWeightKg: st.rightWeightKg }
      );
    }
    this._syncMeshVisualState(st);
    return {
      ok: true,
      solved: false,
      passable: false,
      leftWeightKg: st.leftWeightKg,
      rightWeightKg: st.rightWeightKg,
      message: `当前双盘负重（左 ${st.leftWeightKg}kg / 右 ${st.rightWeightKg}kg）尚未平衡（需双盘各 >=30kg 且差值 <=${tol}kg）。`,
    };
  }

  igniteElementalRuneBrazier(mechId, actor = null, elementId = 'wind', { roller = new DiceRoller() } = {}) {
    const st = this.states.get(mechId);
    if (!st || st.type !== MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE) {
      return { ok: false, reason: '目标并非四元素符文火盆阵。' };
    }
    if (st.solved) {
      return { ok: true, solved: true, ignitedElements: [...st.ignitedElements], message: `${st.name}已全部共鸣点亮。` };
    }
    const targetSeq = st.def?.targetSequence || ['wind', 'fire', 'water', 'earth'];
    const normEl = String(elementId || '').toLowerCase().trim();
    const expectedEl = targetSeq[st.ignitedElements.length];

    if (normEl === expectedEl) {
      st.ignitedElements.push(normEl);
      this._syncMeshVisualState(st);
      if (st.ignitedElements.length >= targetSeq.length) {
        const actorName = actor?.name || '冒险者';
        return this._completeMechanismResolution(
          st,
          'elemental_sequence_ignited',
          `${actorName} 按古碑星序依次燃起苍风、赤焰、寒潮、厚土四座圣火盆，【${st.name}】灵脉共鸣并赐下古代秘宝！`,
          { ignitedElements: [...st.ignitedElements] }
        );
      }
      return {
        ok: true,
        solved: false,
        ignitedElements: [...st.ignitedElements],
        nextIndex: st.ignitedElements.length,
        message: `成功点亮「${normEl}」元素火盆（进度 ${st.ignitedElements.length}/${targetSeq.length}）。`,
      };
    }

    // Wrong sequence -> backlash ember burst & reset!
    st.ignitedElements = [];
    this._syncMeshVisualState(st);
    const dmgRoll = roller.rollFormula(st.def?.damageDice || '2d6');
    const backlashDamage = Math.max(1, Math.floor(dmgRoll.total * 0.5));
    if (actor && typeof actor.hp === 'number') {
      actor.hp = Math.max(0, actor.hp - backlashDamage);
    }
    const msg = `元素序位错乱！【${st.name}】迸发逆流火舌造成 ${backlashDamage} 点火焰反噬，四座火盆尽数熄灭重置！`;
    this._emit('puzzle_backlash', st, { attemptedElement: normEl, expectedElement: expectedEl, backlashDamage, message: msg });
    return {
      ok: true,
      solved: false,
      backlashTriggered: true,
      backlashDamage,
      ignitedElements: [],
      message: msg,
    };
  }

  crankHydraulicLiftBridge(mechId, actor = null, pressureStep = 1) {
    const st = this.states.get(mechId);
    if (!st || st.type !== MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE) {
      return { ok: false, reason: '目标并非古矮人齿轮水压升降桥。' };
    }
    if (st.solved || st.state === 'open') {
      return { ok: true, solved: true, passable: true, hydraulicPressureStage: st.hydraulicPressureStage, message: `${st.name}已完全升起锁固。` };
    }
    const req = Math.max(1, Number(st.def?.requiredPressureStages) || 3);
    st.hydraulicPressureStage = Math.min(req, Math.max(0, (st.hydraulicPressureStage || 0) + Math.max(1, Number(pressureStep) || 1)));
    this._syncMeshVisualState(st);
    if (st.hydraulicPressureStage >= req) {
      const actorName = actor?.name || '冒险者';
      return this._completeMechanismResolution(
        st,
        'hydraulic_pressure_full',
        `${actorName} 旋满三级红铜水压总阀，蒸汽推动双联大齿轮将【${st.name}】稳稳升平贯通深渊！`,
        { hydraulicPressureStage: st.hydraulicPressureStage }
      );
    }
    return {
      ok: true,
      solved: false,
      passable: false,
      hydraulicPressureStage: st.hydraulicPressureStage,
      requiredPressureStages: req,
      message: `水压缸轰鸣增压（当前水压级数 ${st.hydraulicPressureStage}/${req}），继续旋阀即可升平桥面。`,
    };
  }

  /**
   * Rogue Counterplay: 游荡者【巧手拆解】 across any of the 10 dungeon puzzles & traps!
   */
  attemptRogueSleightDisarm(mechId, actor = null, rollerOptions = {}) {
    const st = this.states.get(mechId);
    if (!st) return { ok: false, reason: `未知机关 ID: ${mechId}` };
    if (st.solved || st.disarmed || st.shattered) {
      return { ok: true, solved: true, disarmed: Boolean(st.disarmed), passable: true, message: `${st.name}已处于破解状态。` };
    }
    const dc = Number(st.def?.disarmDC ?? st.def?.solveDC ?? 13);
    const unit = actor || { name: '游荡者', classId: 'rogue', level: 4, abilities: { DEX: 17 }, skillProficiencies: ['巧手'], hp: 28, maxHp: 28 };
    const check = rollSkillCheck(unit, '巧手', dc, rollerOptions);
    if (check.success) {
      return this._completeMechanismResolution(
        st,
        'rogue_sleight_disarm',
        `${check.formattedHeader} ${check.summary} —— ${unit.name} 施展【巧手拆解】精准卸除棘轮簧片与暗销，完美破解【${st.name}】并起出古代秘宝！`,
        { checkResult: check }
      );
    }
    if (isTrapMechanismType(st.type) && (check.isFumble || check.total <= dc - 5)) {
      const trig = this._fireTrapHazard(st, unit, rollerOptions.roller);
      return { ok: true, solved: false, disarmed: false, triggered: true, checkResult: check, triggerOutcome: trig, message: `${check.formattedHeader} 拆解失手触发机关！${trig.message}` };
    }
    return { ok: true, solved: false, disarmed: false, triggered: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 锁芯簧片咬合极紧，【${st.name}】尚未解开。` };
  }

  /**
   * Mage Counterplay: 法师【奥术破译】 across any rune puzzle, mirror array, brazier, totem, secret wall, or trap!
   */
  attemptMageArcanaDecipher(mechId, actor = null, rollerOptions = {}) {
    const st = this.states.get(mechId);
    if (!st) return { ok: false, reason: `未知机关 ID: ${mechId}` };
    if (st.solved || st.disarmed || st.shattered) {
      return { ok: true, solved: true, disarmed: Boolean(st.disarmed), passable: true, message: `${st.name}已处于破译状态。` };
    }
    const dc = Number(st.def?.solveDC ?? st.def?.disarmDC ?? 12);
    const unit = actor || { name: '奥术法师', classId: 'wizard', level: 4, abilities: { INT: 17 }, skillProficiencies: ['奥术'], hp: 24, maxHp: 24 };
    const check = rollSkillCheck(unit, '奥术', dc, rollerOptions);
    if (check.success) {
      return this._completeMechanismResolution(
        st,
        'mage_arcana_decipher',
        `${check.formattedHeader} ${check.summary} —— ${unit.name} 施展【奥术破译】逆向重构魔网回路，令【${st.name}】符文共鸣瓦解并显露古代秘宝！`,
        { checkResult: check }
      );
    }
    return { ok: true, solved: false, disarmed: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 古代魔网相位晦涩，暂未破译【${st.name}】。` };
  }

  /**
   * Warrior Counterplay: 战士【力量卡死齿轮】/强拧泄压阀/破锤裂墙 across mechanical traps, bridges, gates, valves & walls!
   */
  attemptWarriorStrengthJamGears(mechId, actor = null, rollerOptions = {}) {
    const st = this.states.get(mechId);
    if (!st) return { ok: false, reason: `未知机关 ID: ${mechId}` };
    if (st.solved || st.disarmed || st.shattered) {
      return { ok: true, solved: true, disarmed: Boolean(st.disarmed), passable: true, message: `${st.name}已被卡死破除。` };
    }
    const dc = Number(st.def?.athleticsDC ?? (Number(st.def?.disarmDC || 13) + 1));
    const unit = actor || { name: '重装战士', classId: 'fighter', level: 4, abilities: { STR: 17 }, skillProficiencies: ['运动'], hp: 36, maxHp: 36 };
    const check = rollSkillCheck(unit, '运动', dc, rollerOptions);
    if (check.success) {
      return this._completeMechanismResolution(
        st,
        'warrior_strength_jam_gears',
        `${check.formattedHeader} ${check.summary} —— ${unit.name} 凭爆发巨力施展【力量卡死齿轮】，硬生生楔死主传动轴破除【${st.name}】并夺得古代秘宝！`,
        { checkResult: check }
      );
    }
    return { ok: true, solved: false, disarmed: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 巨型青铜齿轮反震剧烈，未能彻底卡死【${st.name}】。` };
  }

  /**
   * Neutral Faction Gadget Counterplay: 使用【中立发条勘探道具】100% 零失误安全破解并获取古代秘宝!
   */
  useNeutralClockworkSurveyTool(mechId, actor = null, toolIdOrItem = 'clockwork_gear_jammer', { inventory = null } = {}) {
    const st = this.states.get(mechId);
    if (!st) return { ok: false, reason: `未知机关 ID: ${mechId}` };
    if (st.solved || st.disarmed || st.shattered) {
      return { ok: true, solved: true, disarmed: Boolean(st.disarmed), passable: true, message: `${st.name}已破解。` };
    }
    const rawToolId = typeof toolIdOrItem === 'object' && toolIdOrItem !== null
      ? (toolIdOrItem.id || toolIdOrItem.toolId)
      : String(toolIdOrItem || st.def?.preferredClockworkToolId || 'clockwork_gear_jammer');
    const toolDef =
      NEUTRAL_CLOCKWORK_SURVEY_TOOLS[rawToolId] ||
      Object.values(NEUTRAL_CLOCKWORK_SURVEY_TOOLS).find((t) => t.nameZh === rawToolId) ||
      NEUTRAL_CLOCKWORK_SURVEY_TOOLS[st.def?.preferredClockworkToolId] ||
      NEUTRAL_CLOCKWORK_SURVEY_TOOLS.clockwork_gear_jammer;

    if (inventory && typeof inventory === 'object') {
      const curCount = Number(inventory[toolDef.id] ?? inventory[toolDef.nameZh] ?? 1);
      if (curCount <= 0) {
        return { ok: false, reason: `行囊中缺少中立发条勘探道具【${toolDef.nameZh}】。` };
      }
      if (inventory[toolDef.id] !== undefined) inventory[toolDef.id] = Math.max(0, curCount - 1);
      else if (inventory[toolDef.nameZh] !== undefined) inventory[toolDef.nameZh] = Math.max(0, curCount - 1);
    }

    const actorName = actor?.name || '勘探先锋';
    return this._completeMechanismResolution(
      st,
      `clockwork_tool:${toolDef.id}`,
      `${actorName} 启用${toolDef.factionOrigin}秘制【${toolDef.nameZh}】，精密发条棘爪瞬时锁止机关核心，零风险破解【${st.name}】并获取古代秘宝！`,
      { usedClockworkTool: toolDef }
    );
  }

  /**
   * V18 Wave-2 (R2-07): Comprehensive Ecological, Monster-Habit, Subterranean-Hearth & Multi-Class
   * Puzzle Resolution Engine across all 18 Dungeon Puzzle & Trap Classes!
   */
  resolvePuzzleInteraction(mechId, actor = null, actionSpec = {}) {
    const st = this.states.get(mechId);
    if (!st) return { ok: false, reason: `未知机关 ID: ${mechId}` };

    const mode = String(actionSpec.mode || actionSpec.action || 'default').toLowerCase().trim();
    const rawItemId = String(
      actionSpec.itemId ||
      actionSpec.ecologicalToolId ||
      actionSpec.toolId ||
      actionSpec.item?.id ||
      ''
    ).toLowerCase().trim();
    const inventory = actionSpec.inventory && typeof actionSpec.inventory === 'object' ? actionSpec.inventory : null;
    const roller = actionSpec.roller instanceof DiceRoller ? actionSpec.roller : new DiceRoller();
    const actorName = actor?.name || `${resolveTerm('npc.otto_renn')}勘探队`;

    const hasEcoItem = (itemId) => {
      if (rawItemId === itemId) return true;
      if (inventory && Number(inventory[itemId] ?? 0) > 0) return true;
      if (Array.isArray(actor?.inventory) && actor.inventory.some((it) => (it?.id || it) === itemId)) return true;
      return false;
    };
    const consumeEcoItemIfPresent = (itemId) => {
      if (inventory && typeof inventory[itemId] === 'number' && inventory[itemId] > 0) {
        inventory[itemId] = Math.max(0, inventory[itemId] - 1);
      }
    };
    const hasSagaFlag = (flagId) =>
      this.worldFlags.has(flagId) ||
      (Array.isArray(actionSpec.worldFlags) && actionSpec.worldFlags.includes(flagId)) ||
      (actionSpec.worldFlags instanceof Set && actionSpec.worldFlags.has(flagId));

    // Universal V17 Multi-Class & Clockwork Tool Counterplay (with Cleaner-Wall Brute-Force Guard!)
    if (
      st.type === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL &&
      (mode === 'brute_smash' || mode === 'force_breach' || mode === 'explode_wall' || mode === 'shatter_spell')
    ) {
      st.cleanerSwarmAlertCount = (st.cleanerSwarmAlertCount || 0) + 1;
      st.hp = st.maxHp;
      st.shattered = false;
      st.solved = false;
      st.passable = false;
      const swarmRoll = roller.rollFormula(st.def?.damageDice || '2d8');
      const dmg = swarmRoll.total;
      if (actor && typeof actor.hp === 'number') {
        actor.hp = Math.max(0, actor.hp - dmg);
      }
      const msg = `暴力砸墙惊动了墙缝内的迷宫清道夫硅虫群！拟态砖甲虫在酸液泡沫中瞬间修复砖缝并反扑撕咬，对 ${actorName} 造成 ${dmg} 点强酸穿刺伤害；唯有依照矮人折尺线索按“三轻两重”轻叩第七列燕尾榫拱心石方可令其主动退让！`;
      this._emit('cleaner_swarm_backlash', st, { backlashDamage: dmg, cleanerSwarmAlertCount: st.cleanerSwarmAlertCount, message: msg });
      return {
        ok: true,
        solved: false,
        passable: false,
        backlashTriggered: true,
        cleanerSwarmTriggered: true,
        wallSelfRepaired: true,
        backlashDamage: dmg,
        damageType: 'Acid',
        message: msg,
      };
    }

    if (mode === 'clockwork_tool' || actionSpec.clockworkToolId) {
      return this.useNeutralClockworkSurveyTool(
        mechId,
        actor,
        actionSpec.clockworkToolId || st.def?.preferredClockworkToolId,
        actionSpec
      );
    }
    if (mode === 'rogue_sleight_disarm' || mode === 'sleight_of_hand') {
      return this.attemptRogueSleightDisarm(mechId, actor, actionSpec);
    }
    if (mode === 'mage_arcana_decipher' || mode === 'arcana') {
      return this.attemptMageArcanaDecipher(mechId, actor, actionSpec);
    }
    if (mode === 'warrior_jam_gears' || mode === 'strength_jam' || mode === 'jam_gears') {
      return this.attemptWarriorStrengthJamGears(mechId, actor, actionSpec);
    }

    // 11) Hermit-Crab Mimic Acoustic Discerning & Iron-Piton Wedge Puzzle
    if (st.type === MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE) {
      if (st.solved) {
        return { ok: true, solved: true, passable: true, monsterIngredientDrops: st.harvestedIngredients, message: `${st.name}已被铁钎锁死并取出宝箱怪蟹腿肉与秘宝。` };
      }
      if (mode === 'reckless_open' || mode === 'open_wrong_chest') {
        st.state = 'triggered';
        st.triggeredCount += 1;
        this._syncMeshVisualState(st);
        const biteRoll = roller.rollFormula(st.def?.damageDice || '2d8');
        const saveMod = actor ? getSavingThrowBonus(actor, 'DEX') : 0;
        const saveD20 = roller.rollD20({ modifier: saveMod });
        const saved = saveD20.total >= Number(st.def?.saveDC || 13);
        const dmg = saved ? Math.max(1, Math.floor(biteRoll.total * 0.5)) : biteRoll.total;
        if (actor && typeof actor.hp === 'number') actor.hp = Math.max(0, actor.hp - dmg);
        const msg = `鲁莽掀盖惊醒了拟态寄居蟹宝箱怪！锯齿巨螯猛然弹起夹击 ${actorName}，造成 ${dmg} 点穿刺伤害！`;
        this._emit('mimic_ambush_bite', st, { backlashDamage: dmg, saved, message: msg });
        return { ok: true, solved: false, backlashTriggered: true, backlashDamage: dmg, saved, message: msg };
      }
      if (mode === 'strike_tuning_fork' || hasEcoItem('true_eye_tuning_fork')) {
        st.mimicSpotted = true;
        if (mode === 'strike_tuning_fork' && !hasEcoItem('chilchuck_iron_piton') && !actionSpec.autoSubdue) {
          const msg = `${actorName} 敲响【真眼共鸣辨伪音叉】，左侧木箱传出清脆空腔回音，右侧木箱则传出沉闷甲壳刮擦浊音并令宝箱怪听觉短暂麻痹（拆解检定难度降低 3 点）！`;
          this._emit('mimic_spotted_acoustic', st, { mimicSpotted: true, message: msg });
          return { ok: true, solved: false, mimicSpotted: true, mimicChestSide: 'right', dcReduction: 3, message: msg };
        }
      }
      if (mode === 'listen_chitin_scrape' || mode === 'perception') {
        const unit = actor || { name: actorName, level: 4, abilities: { WIS: 16 }, skillProficiencies: ['察觉'] };
        const check = rollSkillCheck(unit, '察觉', Number(st.def?.perceptionDC || 12), actionSpec);
        if (check.success) {
          st.mimicSpotted = true;
          const msg = `${check.formattedHeader} ${check.summary} —— ${unit.name} 屏息贴近箱缝，敏锐捕捉到右侧宝箱内寄居蟹步足刮擦木壁的细微沙沙声！`;
          this._emit('mimic_spotted_acoustic', st, { mimicSpotted: true, check, message: msg });
          if (!actionSpec.pinImmediately) {
            return { ok: true, solved: false, mimicSpotted: true, mimicChestSide: 'right', checkResult: check, message: msg };
          }
        } else {
          return { ok: true, solved: false, mimicSpotted: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 迷宫风声嘈杂，暂未分辨出哪只宝箱内藏有甲壳异响。` };
        }
      }
      if (mode === 'wedge_iron_piton' || hasEcoItem('chilchuck_iron_piton')) {
        if (hasEcoItem('chilchuck_iron_piton')) {
          consumeEcoItemIfPresent('chilchuck_iron_piton');
          return this._completeMechanismResolution(
            st,
            'chilchuck_iron_piton_wedge',
            `${actorName} 以老练锁匠手法将【锁匠精钢卡缝铁钎】闪电般楔入右侧箱盖咬合缝，死死卡住寄居蟹宝箱怪双螯并挑断足筋，安全开启左侧真宝箱，收获肥美宝箱怪蟹腿肉与古代秘宝！`
          );
        }
      }
      const effDC = Math.max(8, Number(st.def?.disarmDC || 12) - (st.mimicSpotted ? 3 : 0));
      const unit = actor || { name: actorName, level: 4, abilities: { DEX: 16, WIS: 14 }, skillProficiencies: ['巧手', '察觉'] };
      const check = rollSkillCheck(unit, '巧手', effDC, actionSpec);
      if (check.success) {
        return this._completeMechanismResolution(
          st,
          'acoustic_piton_disarm',
          `${check.formattedHeader} ${check.summary} —— ${unit.name} 听音辨清甲壳方位后以铁钎精准卡死箱盖缝隙，无伤制服拟态宝箱怪，收获鲜甜蟹腿肉与古宝箱秘宝！`,
          { checkResult: check }
        );
      }
      return { ok: true, solved: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 铁钎未能楔入甲壳死角，宝箱怪在箱内警惕缩紧了螯足。` };
    }

    // 12) Living-Armor Wormwood Smoke Brazier (saga_03)
    if (st.type === MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER) {
      if (st.solved) {
        return { ok: true, solved: true, passable: true, keepsakeItem: st.def?.keepsakeItem, monsterIngredientDrops: st.harvestedIngredients, message: `${st.name}已由苦艾药烟平息，老兵银婚戒与软体贝肉已妥善收好。` };
      }
      if (mode === 'reckless_strike' || mode === 'brute_smash') {
        const slashRoll = roller.rollFormula(st.def?.damageDice || '2d6');
        const dmg = slashRoll.total;
        if (actor && typeof actor.hp === 'number') actor.hp = Math.max(0, actor.hp - dmg);
        const msg = `强行挥刃惊怒了整排活动铠甲群落！领头缺角橡叶肩章铠甲挥剑反劈，对 ${actorName} 造成 ${dmg} 点挥砍伤害，硬拼恐将损毁甲内老兵遗物！`;
        this._emit('living_armor_counterattack', st, { backlashDamage: dmg, message: msg });
        return { ok: true, solved: false, backlashTriggered: true, backlashDamage: dmg, message: msg };
      }
      if (mode === 'light_wormwood_brazier' || hasEcoItem('wormwood_incense_bundle') || hasSagaFlag('saga_03_mugwort_prepared')) {
        if (hasEcoItem('wormwood_incense_bundle')) consumeEcoItemIfPresent('wormwood_incense_bundle');
        st.wormwoodLit = true;
        return this._completeMechanismResolution(
          st,
          'wormwood_incense_pacified',
          `${actorName} 在紫铜熏炉中点燃陈年苦艾草药束，清苦药烟钻入铠甲关节缝隙，寄生的软体群生虫受激齐齐松脱卸甲！免除血战无损拾得伍长罗兰的刻名银婚戒与鲜活活动铠甲软体贝肉！`,
          { combatAvoided: true }
        );
      }
      const skill = mode === 'divert_geothermal_steam' ? '自然' : '自然';
      const unit = actor || { name: actorName, level: 4, abilities: { WIS: 16, INT: 14 }, skillProficiencies: ['自然', '生存'] };
      const check = rollSkillCheck(unit, skill, Number(st.def?.natureDC || 12), actionSpec);
      if (check.success) {
        st.wormwoodLit = true;
        return this._completeMechanismResolution(
          st,
          'geothermal_wormwood_steam_pacified',
          `${check.formattedHeader} ${check.summary} —— ${unit.name} 旋开哨所地热滚水蒸汽阀熏蒸苦艾残叶，温热药雾令活动铠甲群落软体肌群舒张脱落，无损寻回老兵罗兰银婚戒并收获鲜活软体贝肉！`,
          { combatAvoided: true, checkResult: check }
        );
      }
      return { ok: true, solved: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 药烟风向偏散，铠甲缝隙内的软体群落仍在警戒翕动。` };
    }

    // 13) Subterranean River Walking-Mushroom Spore-Bridge Cultivator
    if (st.type === MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR) {
      if (st.solved) {
        return { ok: true, solved: true, passable: true, bridgedFloorSpan: st.def?.bridgedFloorSpan, message: `${st.name}已结成稳固富有弹性的阔伞走路菇浮桥。` };
      }
      if (mode === 'scatter_grain_bran' || mode === 'scatter_glowing_spores' || hasEcoItem('glowing_spore_bran_pouch')) {
        if (hasEcoItem('glowing_spore_bran_pouch')) consumeEcoItemIfPresent('glowing_spore_bran_pouch');
        return this._completeMechanismResolution(
          st,
          'spore_bran_mushroom_bridge',
          `${actorName} 向暗河断桥浅滩撒出【发光菌粉与发酵谷糠】，三株巨型阔伞走路菇迈着圆润菌足涉水聚拢扎根，交叠成天然富有弹性的菌伞踏脚浮桥贯通暗河，并可顺手采下肥厚菌盖与脆嫩菌足！`
        );
      }
      const unit = actor || { name: actorName, level: 4, abilities: { WIS: 15, INT: 14 }, skillProficiencies: ['自然', '生存'] };
      const check = rollSkillCheck(unit, '自然', Number(st.def?.natureDC || 11), actionSpec);
      if (check.success) {
        return this._completeMechanismResolution(
          st,
          'nature_spore_lure_bridge',
          `${check.formattedHeader} ${check.summary} —— ${unit.name} 刮取岸壁荧光母孢混入干粮碎屑撒入浅滩，成功诱引大型阔伞走路菇扎根拼合成跨河弹性浮桥！`,
          { checkResult: check }
        );
      }
      return { ok: true, solved: false, passable: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 孢子饵料被暗河急流冲散，走路菇群仍在对岸徘徊。` };
    }

    // 14) Sunken Canal Brass Sluice-Winch & Drainage Waterwheel Lock (saga_05)
    if (st.type === MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK) {
      if (st.solved) {
        return { ok: true, solved: true, passable: true, revealedSecretDoorId: st.def?.revealedSecretDoorId, waterLevelDeltaM: st.def?.waterLevelDeltaM, message: `${st.name}已排干半淹水乡积水，银镜工匠密室门已显露。` };
      }
      if (hasEcoItem('brass_canal_sluice_lever')) {
        consumeEcoItemIfPresent('brass_canal_sluice_lever');
        return this._completeMechanismResolution(
          st,
          'brass_sluice_lever_drain',
          `${actorName} 将【水乡黄铜蜗轮水闸曲柄】嵌入古石闸轴孔顺畅旋开，排水水车轰鸣旋转将半淹民居街巷水位降低 0.85 米，石阶下被淹没的盲眼银镜工匠托比亚斯地下密室铜门赫然显露！`,
          { waterLevelDeltaM: st.def?.waterLevelDeltaM }
        );
      }
      const useInvestigation = mode === 'investigation' || mode === 'inspect_gears';
      const skill = useInvestigation ? '调查' : '运动';
      const dc = useInvestigation ? Number(st.def?.investigationDC || 12) : Number(st.def?.athleticsDC || 13);
      const unit = actor || { name: actorName, level: 4, abilities: { STR: 16, INT: 15 }, skillProficiencies: ['运动', '调查'] };
      const check = rollSkillCheck(unit, skill, dc, actionSpec);
      if (check.success) {
        return this._completeMechanismResolution(
          st,
          `canal_waterwheel_${skill}`,
          `${check.formattedHeader} ${check.summary} —— ${unit.name} 卸去水锈卡阻并扳动黄铜水闸蜗轮与排水水车，半淹街巷积水退去，显露出银镜工匠托比亚斯的地下玻璃工坊密室门！`,
          { waterLevelDeltaM: st.def?.waterLevelDeltaM, checkResult: check }
        );
      }
      return { ok: true, solved: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 古运河石闸蜗轮裹满水垢青苔，暂未扳动泄水闸板。` };
    }

    // 15) Conservatory Mandrake Honey-Tea & Earmuff Harvest Bed (saga_07)
    if (st.type === MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED) {
      if (st.solved) {
        return { ok: true, solved: true, keepsakeItem: st.def?.keepsakeItem, monsterIngredientDrops: st.harvestedIngredients, message: `${st.name}中的百年人形曼德拉参王已无伤活采。` };
      }
      const hasTea = mode === 'pour_warm_honey_tea' || hasEcoItem('warm_ceylon_honey_tea');
      const hasEarmuffs =
        mode === 'wear_earmuffs_harvest' ||
        Boolean(actionSpec.earmuffsEquipped) ||
        hasEcoItem('sheepwool_beeswax_earmuffs') ||
        hasEcoItem('cotton_earmuffs') ||
        hasSagaFlag('saga_07_earmuffs_and_tea_ready');

      if (mode === 'reckless_bare_pull' || mode === 'bare_hand_yank') {
        const screamRoll = roller.rollFormula(st.def?.damageDice || '3d6');
        const saveMod = actor ? getSavingThrowBonus(actor, 'CON') : 0;
        const saveD20 = roller.rollD20({ modifier: saveMod });
        const saved = saveD20.total >= Number(st.def?.saveDC || 14);
        const dmg = saved ? Math.max(1, Math.floor(screamRoll.total * 0.5)) : screamRoll.total;
        if (actor && typeof actor.hp === 'number') actor.hp = Math.max(0, actor.hp - dmg);
        if (!saved && actor && typeof actor === 'object') {
          if (!Array.isArray(actor.conditions)) actor.conditions = [];
          if (!actor.conditions.some((c) => (c?.id || c) === 'stunned')) {
            actor.conditions.push({ id: 'stunned', turns: 1 });
          }
        }
        const msg = `未戴隔音耳罩强行硬拔曼德拉草！出土瞬间凄厉高频尖啸震彻花房，对 ${actorName} 造成 ${dmg} 点雷鸣音波反噬${saved ? '' : '并令其陷入耳鸣震慑'}！`;
        this._emit('mandrake_scream_backlash', st, { backlashDamage: dmg, saved, message: msg });
        return { ok: true, solved: false, backlashTriggered: true, ultrasonicScreamTriggered: true, backlashDamage: dmg, saved, message: msg };
      }

      if (hasTea) {
        if (hasEcoItem('warm_ceylon_honey_tea')) consumeEcoItemIfPresent('warm_ceylon_honey_tea');
        st.mandrakeAsleep = true;
        st.earmuffsEquipped = hasEarmuffs;
        return this._completeMechanismResolution(
          st,
          'warm_honey_tea_slumber_harvest',
          `${actorName} 将温热野蜂蜜红茶缓缓浇灌于根颈温床，百年人形曼德拉参王吸着甘甜茶香酣然入睡，零尖啸无伤滑出腐殖土，完美收获五倍药力参王信物与上等曼德拉参根！`,
          { potencyMultiplier: 5.0, ultrasonicScreamBlocked: true }
        );
      }

      if (hasEarmuffs) {
        st.earmuffsEquipped = true;
        return this._completeMechanismResolution(
          st,
          'beeswax_earmuffs_safe_harvest',
          `${actorName} 戴紧【双层蜂蜡绵羊绒隔音耳罩】完全隔绝高频尖啸音波，稳稳拔出完整的百年人形曼德拉参王与肥厚参根食材！`,
          { potencyMultiplier: 3.5, ultrasonicScreamBlocked: true }
        );
      }

      const unit = actor || { name: actorName, level: 4, abilities: { WIS: 16 }, skillProficiencies: ['自然'] };
      const check = rollSkillCheck(unit, '自然', Number(st.def?.natureDC || 12), actionSpec);
      if (check.success) {
        return this._completeMechanismResolution(
          st,
          'nature_moss_muffle_harvest',
          `${check.formattedHeader} ${check.summary} —— ${unit.name} 以湿润厚苔裹住曼德拉草叶冠隔音并顺根脉轻巧起出百年曼德拉参王！`,
          { checkResult: check, ultrasonicScreamBlocked: true }
        );
      }
      const screamRoll = roller.rollFormula('2d6');
      const dmg = Math.max(1, Math.floor(screamRoll.total * 0.5));
      if (actor && typeof actor.hp === 'number') actor.hp = Math.max(0, actor.hp - dmg);
      return {
        ok: true,
        solved: false,
        backlashTriggered: true,
        backlashDamage: dmg,
        checkResult: check,
        message: `${check.formattedHeader} ${check.summary} —— 拔采手法惊醒了浅眠参苗，溢出的半声尖啸造成 ${dmg} 点音波震荡；建议先佩戴绵羊蜂蜡耳罩或浇灌温热蜂蜜红茶！`,
      };
    }

    // 16) Dungeon-Cleaner 7th-Column Dovetail Keystone Cipher Wall (saga_10)
    if (st.type === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL) {
      if (st.solved) {
        return { ok: true, solved: true, passable: true, shortcutUnlocked: true, message: `${st.name}的拟态砖甲虫已整齐退开，深层隐藏捷径畅通无阻。` };
      }
      const correctCol = Number(actionSpec.column ?? 7) === 7;
      const correctRhythm =
        !actionSpec.rhythm ||
        actionSpec.rhythm === 'three_light_two_heavy' ||
        actionSpec.rhythm === '三轻两重';
      if (
        (mode === 'rhythm_tap_seventh_keystone' || mode === 'knock_keystone' || hasEcoItem('dwarven_brass_folding_ruler') || hasSagaFlag('saga_10_keystone_rhythm_learned')) &&
        correctCol &&
        correctRhythm
      ) {
        return this._completeMechanismResolution(
          st,
          'dwarven_ruler_seventh_keystone_rhythm',
          `${actorName} 展开【铜砧黄铜营造折尺】量准第七列燕尾榫拱心石，以石匠口诀“三轻两重”节拍清脆叩响；墙体内的拟态砖甲虫与清道夫虫群听令自动整齐向两侧退开，敞开通往迷宫深层的隐藏拱门捷径！`,
          { shortcutUnlocked: true, keystoneColumn: 7, knockRhythm: 'three_light_two_heavy' }
        );
      }
      const unit = actor || { name: actorName, level: 4, abilities: { INT: 16, WIS: 14 }, skillProficiencies: ['调查'] };
      const check = rollSkillCheck(unit, '调查', Number(st.def?.investigationDC || 12), actionSpec);
      if (check.success) {
        return this._completeMechanismResolution(
          st,
          'investigation_dovetail_cipher',
          `${check.formattedHeader} ${check.summary} —— ${unit.name} 辨出第七列拱心石独特的燕尾榫灰缝与锤印节拍，按“三轻两重”轻叩唤醒维护口令，拟态砖甲虫整齐退让敞开深层隐藏捷径！`,
          { shortcutUnlocked: true, checkResult: check }
        );
      }
      return { ok: true, solved: false, passable: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 叩击节拍未合营造司模数，墙缝内传来清道夫甲虫警惕的刮擦声（切勿暴力砸墙）。` };
    }

    // 17) Subterranean Cottage Stone Hearth & Delicious-in-Dungeon Iron Stewpot Station
    if (st.type === MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION) {
      st.hearthFireLit = true;
      if (mode === 'inspect_mantelpiece' || mode === 'read_journal') {
        st.mantelpieceJournalClaimed = true;
        const journal = st.def?.mantelpieceJournalItem;
        if (journal?.unlockFlag) this.worldFlags.add(journal.unlockFlag);
        this._syncMeshVisualState(st);
        const msg = `${actorName} 在地下民居石壁炉的橡木炉架上发现了前人留下的《深层地下民居炊事与魔物生态手记》与半罐岩盐香料！`;
        this._emit('hearth_journal_discovered', st, { journal, message: msg });
        return {
          ok: true,
          solved: st.solved,
          hearthFireLit: true,
          mantelpieceJournalClaimed: true,
          discoveredJournal: journal,
          sagaUnlockedFlags: journal?.unlockFlag ? [journal.unlockFlag] : [],
          message: msg,
        };
      }

      const ingredientNameZh =
        actionSpec.ingredientNameZh ||
        (rawItemId === 'mimic_crab_claw_meat'
          ? '宝箱怪肥美蟹腿肉'
          : rawItemId === 'walking_mushroom_cap'
            ? '阔伞走路菇菌盖'
            : rawItemId === 'living_armor_colony_mollusk'
              ? '活动铠甲软体贝肉'
              : rawItemId === 'mandrake_tuber_root'
                ? '安睡曼德拉参根'
                : '迷宫鲜菇与魔物高汤底料');
      if (rawItemId && inventory && typeof inventory[rawItemId] === 'number' && inventory[rawItemId] > 0) {
        inventory[rawItemId] = Math.max(0, inventory[rawItemId] - 1);
      }

      const healRoll = roller.rollFormula(st.def?.healFormula || '2d8+8');
      const healedHp = healRoll.total;
      const clearedConditions = [];
      const clearSet = new Set(st.def?.clearsFatigueConditions || ['cold_damp_fatigue', 'chilled', 'exhaustion', 'poisoned']);

      const partyTargets = Array.isArray(actionSpec.party) && actionSpec.party.length > 0
        ? actionSpec.party
        : actor
          ? [actor]
          : [];
      for (const member of partyTargets) {
        if (!member || typeof member !== 'object') continue;
        if (typeof member.hp === 'number') {
          const cap = typeof member.maxHp === 'number' ? member.maxHp : member.hp + healedHp;
          member.hp = Math.min(cap, member.hp + healedHp);
        }
        if (member.spellSlots && typeof member.spellSlots === 'object') {
          const lv1 = member.spellSlots[1] || member.spellSlots.level1;
          if (lv1 && typeof lv1.current === 'number' && typeof lv1.max === 'number') {
            lv1.current = Math.min(lv1.max, lv1.current + 1);
          }
        }
        if (Array.isArray(member.conditions)) {
          const kept = [];
          for (const c of member.conditions) {
            const cid = c?.id || c;
            if (clearSet.has(cid)) clearedConditions.push(cid);
            else kept.push(c);
          }
          member.conditions = kept;
        }
      }

      st.hearthMealsCooked = (st.hearthMealsCooked || 0) + 1;
      const newlyFoundJournal = !st.mantelpieceJournalClaimed ? st.def?.mantelpieceJournalItem : null;
      st.mantelpieceJournalClaimed = true;

      return this._completeMechanismResolution(
        st,
        'subterranean_hearth_monster_stew',
        `${actorName} 在地下石屋壁炉添柴燃起温暖炉火，往悬吊铸铁大锅中投入【${ingredientNameZh}】慢炖出热气腾腾的迷宫魔物浓汤！恢复 ${healedHp} 点生命值与 1 环法术位，彻底驱散寒湿疲惫，并在壁炉木架上发现前人留下的《深层地下民居炊事与魔物生态手记》！`,
        {
          hearthFireLit: true,
          hearthMealsCooked: st.hearthMealsCooked,
          cookedIngredientZh: ingredientNameZh,
          healedHp,
          restoredSpellSlotLevel: Number(st.def?.restoresSpellSlotLevel || 1),
          clearedConditions,
          discoveredJournal: newlyFoundJournal || st.def?.mantelpieceJournalItem,
        }
      );
    }

    // 18) Otherworlder Three-Ring Armillary Hexagram Astrolabe Dial (saga_02)
    if (st.type === MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL) {
      if (st.solved) {
        return { ok: true, solved: true, passable: true, keepsakeItem: st.def?.keepsakeItem, astrolabeRingAngles: st.astrolabeRingAngles, message: `${st.name}已按 11:42 星轨收敛角锁定共鸣，观星秘宝匣已开启。` };
      }
      const watchMatched =
        mode === 'align_pocketwatch_calculus' ||
        actionSpec.watchTime === '11:42' ||
        hasEcoItem('hoshino_1924_pocketwatch') ||
        hasSagaFlag('lore_saga02_roadside_hexagram_read') ||
        (Array.isArray(actionSpec.ringAngles) &&
          actionSpec.ringAngles[0] === 11 &&
          actionSpec.ringAngles[1] === 4 &&
          actionSpec.ringAngles[2] === 2);

      if (watchMatched) {
        st.astrolabeRingAngles = [11, 4, 2];
        return this._completeMechanismResolution(
          st,
          'hoshino_pocketwatch_calculus_alignment',
          `${actorName} 对照古星轨擒纵铜怀表停摆的 11:42 刻度与台沿星象收敛铭文，将三层符文石环依次旋至 [11, 4, 2] 星角；六芒星芒贯通共鸣，沉没尖塔隐藏的古观星师秘宝匣应声弹出！`,
          { otherworldRelicUnlocked: true, astrolabeRingAngles: [11, 4, 2] }
        );
      }

      if (mode === 'rotate_rings') {
        const ringIdx = Math.max(0, Math.min(2, Number(actionSpec.ringIndex ?? 0)));
        const step = Number(actionSpec.step ?? 1);
        st.astrolabeRingAngles[ringIdx] = (((st.astrolabeRingAngles[ringIdx] + step) % 12) + 12) % 12;
        const target = st.def?.targetRingAngles || [11, 4, 2];
        if (
          st.astrolabeRingAngles[0] === target[0] &&
          st.astrolabeRingAngles[1] === target[1] &&
          st.astrolabeRingAngles[2] === target[2]
        ) {
          return this._completeMechanismResolution(
            st,
            'manual_three_ring_alignment',
            `${actorName} 手动将三环浑天六芒星盘精确拨至 [11, 4, 2] 收敛星角，成功开启隐藏观星秘宝匣！`,
            { otherworldRelicUnlocked: true, astrolabeRingAngles: [...st.astrolabeRingAngles] }
          );
        }
        return {
          ok: true,
          solved: false,
          astrolabeRingAngles: [...st.astrolabeRingAngles],
          message: `已拨动第 ${ringIdx + 1} 层浑天符文石环，当前三环星角刻度为 [${st.astrolabeRingAngles.join(', ')}]。`,
        };
      }

      const skill = mode === 'investigation' ? '调查' : '奥术';
      const dc = mode === 'investigation' ? Number(st.def?.investigationDC || 13) : Number(st.def?.solveDC || 13);
      const unit = actor || { name: actorName, level: 5, abilities: { INT: 17 }, skillProficiencies: ['奥术', '调查'] };
      const check = rollSkillCheck(unit, skill, dc, actionSpec);
      if (check.success) {
        st.astrolabeRingAngles = [11, 4, 2];
        return this._completeMechanismResolution(
          st,
          `astrolabe_calculus_${skill}`,
          `${check.formattedHeader} ${check.summary} —— ${unit.name} 推演出台沿古星轨铭文对应的 [11, 4, 2] 浑天星角，三环符文轰然对位，弹出隐藏观星秘宝匣！`,
          { otherworldRelicUnlocked: true, astrolabeRingAngles: [11, 4, 2], checkResult: check }
        );
      }
      return { ok: true, solved: false, checkResult: check, message: `${check.formattedHeader} ${check.summary} —— 古观星星轨铭文晦涩难解，三层符文石环尚未对齐收敛相位。` };
    }

    // Fallback delegation for existing classes 1..10 & open-world mechanisms
    return this.interact(mechId, actor, { ...actionSpec, _fromResolve: true });
  }

  interact(mechId, actor, actionSpec = {}) {
    const st = this.states.get(mechId);
    if (!st) return { ok: false, reason: `未知机关 ID: ${mechId}` };

    if (
      !actionSpec._fromResolve &&
      (st.type === MECHANISM_TYPES.MIMIC_CHEST_ACOUSTIC_DISCERNING_PUZZLE ||
        st.type === MECHANISM_TYPES.LIVING_ARMOR_WORMWOOD_SMOKE_BRAZIER ||
        st.type === MECHANISM_TYPES.WALKING_MUSHROOM_SPORE_BRIDGE_CULTIVATOR ||
        st.type === MECHANISM_TYPES.SUNKEN_CANAL_SLUICE_WATERWHEEL_LOCK ||
        st.type === MECHANISM_TYPES.MANDRAKE_HONEY_TEA_HARVEST_BED ||
        st.type === MECHANISM_TYPES.DUNGEON_CLEANER_KEYSTONE_DOVETAIL_WALL ||
        st.type === MECHANISM_TYPES.SUBTERRANEAN_COTTAGE_HEARTH_STEWPOT_STATION ||
        st.type === MECHANISM_TYPES.OTHERWORLDER_HEXAGRAM_ASTROLABE_DIAL)
    ) {
      return this.resolvePuzzleInteraction(mechId, actor, actionSpec);
    }

    const mode = String(actionSpec.mode || 'default').toLowerCase();

    // Universal V17 Multi-Class & Neutral Clockwork Gadget Counterplay Modes
    if (mode === 'rogue_sleight_disarm' || mode === 'sleight_of_hand' || mode === 'disarm') {
      return this.attemptRogueSleightDisarm(mechId, actor, actionSpec);
    }
    if (mode === 'mage_arcana_decipher' || mode === 'arcana' || mode === 'decipher') {
      return this.attemptMageArcanaDecipher(mechId, actor, actionSpec);
    }
    if (mode === 'warrior_jam_gears' || mode === 'strength_jam' || mode === 'jam_gears') {
      return this.attemptWarriorStrengthJamGears(mechId, actor, actionSpec);
    }
    if (mode === 'clockwork_tool' || actionSpec.clockworkToolId) {
      return this.useNeutralClockworkSurveyTool(
        mechId,
        actor,
        actionSpec.clockworkToolId || st.def?.preferredClockworkToolId,
        actionSpec
      );
    }

    if (st.type === MECHANISM_TYPES.ASTRAL_REFRACTION_BRONZE_MIRROR_ARRAY) {
      if (mode === 'solve_check') return this.attemptMageArcanaDecipher(mechId, actor, actionSpec);
      return this.rotateAstralBronzeMirror(mechId, actor, actionSpec.step ?? 1);
    }
    if (st.type === MECHANISM_TYPES.COUNTERWEIGHT_DUAL_PLATE_PORTCULLIS) {
      return this.adjustCounterweightPlates(mechId, actor, actionSpec);
    }
    if (st.type === MECHANISM_TYPES.FOUR_ELEMENT_RUNE_BRAZIER_SEQUENCE) {
      return this.igniteElementalRuneBrazier(mechId, actor, actionSpec.elementId || 'wind', actionSpec);
    }
    if (st.type === MECHANISM_TYPES.DWARVEN_GEAR_HYDRAULIC_LIFT_BRIDGE) {
      return this.crankHydraulicLiftBridge(mechId, actor, actionSpec.pressureStep ?? 1);
    }
    if (
      st.type === MECHANISM_TYPES.CONSTELLATION_DIAL ||
      st.type === MECHANISM_TYPES.LIGHT_REFRACTION_PRISM_PILLAR
    ) {
      if (mode === 'solve_check') return this.solveConstellationDialByCheck(mechId, actor, actionSpec);
      return this.rotateConstellationDial(mechId, actor, actionSpec.step ?? 1);
    }
    if (st.type === MECHANISM_TYPES.CRACKED_SECRET_WALL) {
      if (actionSpec.spellId) {
        return this.applySpellOrDamageToWall(mechId, actionSpec.spellId, actor, actionSpec.damage || 0, actionSpec.damageType);
      }
      return this.attemptForceBreachWall(mechId, actor, actionSpec);
    }
    if (isTrapMechanismType(st.type)) {
      if (mode === 'jump_evade') return this.attemptJumpEvadeTrap(mechId, actor, actionSpec);
      return this.attemptDisarmTrap(mechId, actor, actionSpec);
    }
    return this.operateWinch(mechId, actor, actionSpec);
  }

  updateAnimations(dt = 0.016, elapsedSec = null) {
    this._elapsedSec = typeof elapsedSec === 'number' ? elapsedSec : this._elapsedSec + dt;
    const lerpRate = Math.min(1.0, Math.max(0.05, dt * 7.5));
    for (const [id, st] of this.states.entries()) {
      const mesh = this.meshes.get(id);
      if (!mesh) continue;
      if (st.type === MECHANISM_TYPES.CONSTELLATION_DIAL && mesh.userData.dialRing) {
        const targetY = -st.dialIndex * (Math.PI * 0.5);
        mesh.userData.dialRing.rotation.y += (targetY - mesh.userData.dialRing.rotation.y) * lerpRate;
      } else if (st.type === MECHANISM_TYPES.WINCH_DRAWBRIDGE_FLOODGATE && mesh.userData.winchDrum) {
        const targetX = st.state === 'open' ? Math.PI * 1.25 : 0.0;
        mesh.userData.winchDrum.rotation.x += (targetX - mesh.userData.winchDrum.rotation.x) * lerpRate;
      } else {
        updateLabyrinthTrapKinematics(mesh, st, this._elapsedSec, dt);
      }
    }
  }

  serializeState() {
    const mechs = {};
    for (const [id, st] of this.states.entries()) {
      mechs[id] = {
        state: st.state,
        dialIndex: st.dialIndex,
        solved: st.solved,
        shattered: st.shattered,
        spotted: st.spotted,
        disarmed: st.disarmed,
        triggeredCount: st.triggeredCount,
        hp: st.hp,
        passable: st.passable,
        leftWeightKg: st.leftWeightKg,
        rightWeightKg: st.rightWeightKg,
        ignitedElements: Array.isArray(st.ignitedElements) ? [...st.ignitedElements] : [],
        hydraulicPressureStage: st.hydraulicPressureStage,
        ancientRelicClaimed: Boolean(st.ancientRelicClaimed),
        resolutionMethod: st.resolutionMethod || null,
        mimicSpotted: Boolean(st.mimicSpotted),
        mimicPinnedWithPiton: Boolean(st.mimicPinnedWithPiton),
        wormwoodLit: Boolean(st.wormwoodLit),
        mandrakeAsleep: Boolean(st.mandrakeAsleep),
        earmuffsEquipped: Boolean(st.earmuffsEquipped),
        cleanerSwarmAlertCount: Number(st.cleanerSwarmAlertCount || 0),
        hearthFireLit: Boolean(st.hearthFireLit),
        hearthMealsCooked: Number(st.hearthMealsCooked || 0),
        mantelpieceJournalClaimed: Boolean(st.mantelpieceJournalClaimed),
        astrolabeRingAngles: Array.isArray(st.astrolabeRingAngles) ? [...st.astrolabeRingAngles] : [0, 0, 0],
        harvestedIngredients: Array.isArray(st.harvestedIngredients) ? [...st.harvestedIngredients] : [],
      };
    }
    return {
      mechanisms: mechs,
      worldFlags: Array.from(this.worldFlags),
    };
  }

  deserializeState(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return;
    if (Array.isArray(snapshot.worldFlags)) {
      this.worldFlags = new Set(snapshot.worldFlags);
    }
    if (snapshot.mechanisms && typeof snapshot.mechanisms === 'object') {
      for (const [id, saved] of Object.entries(snapshot.mechanisms)) {
        const st = this.states.get(id);
        if (!st || !saved) continue;
        Object.assign(st, saved);
        this._syncMeshVisualState(st);
      }
    }
  }
}

/* ============================================================================
 * 5. Polymorphic Global Content Registry Auto-Registration
 * ========================================================================== */

export function registerPuzzlesAndExoticCompanions(registry = GLOBAL_CONTENT_REGISTRY) {
  if (!registry || typeof registry.registerPuzzleOrCompanion !== 'function') {
    return { companionsRegistered: 0, mechanismsRegistered: 0 };
  }
  let companionsRegistered = 0;
  let mechanismsRegistered = 0;

  for (const comp of EXOTIC_COMPANION_LIST) {
    registry.registerPuzzleOrCompanion({ kind: 'exotic_companion', ...comp });
    companionsRegistered++;
  }
  for (const mech of DUNGEON_PUZZLES_AND_MECHANISMS) {
    registry.registerPuzzleOrCompanion({ kind: 'dungeon_mechanism', ...mech });
    mechanismsRegistered++;
  }

  return { companionsRegistered, mechanismsRegistered };
}

registerPuzzlesAndExoticCompanions(GLOBAL_CONTENT_REGISTRY);

/**
 * Standalone functional entry point for resolving any of the 18 Dungeon Puzzle, Ecological Monster-Habit,
 * Subterranean Hearth, or Tactical Trap interactions.
 * Supports either:
 *   - resolvePuzzleInteraction(controllerInstance, mechId, actor, actionSpec)
 *   - resolvePuzzleInteraction(mechDefOrId, actor, actionSpec)
 */
export function resolvePuzzleInteraction(controllerOrMech, mechIdOrActor = null, actorOrSpec = {}, maybeSpec = {}) {
  if (controllerOrMech instanceof DungeonMechanismController) {
    return controllerOrMech.resolvePuzzleInteraction(mechIdOrActor, actorOrSpec, maybeSpec);
  }
  const def =
    typeof controllerOrMech === 'string'
      ? DUNGEON_PUZZLES_BY_ID[controllerOrMech] ||
        createLabyrinthTrapInstanceDef(controllerOrMech, `temp_${controllerOrMech}`, { x: 0, y: 0, z: 0 })
      : controllerOrMech?.def || controllerOrMech;
  if (!def || !def.id) {
    return { ok: false, reason: '无效的机关实例或控制器参数。' };
  }
  const tempCtrl = new DungeonMechanismController({ mechanisms: [def] });
  return tempCtrl.resolvePuzzleInteraction(def.id, mechIdOrActor, actorOrSpec || {});
}

export default {
  MECHANISM_TYPES,
  LABYRINTH_TRAP_TYPES,
  ELEMENTAL_BRAZIER_ELEMENTS,
  NEUTRAL_CLOCKWORK_SURVEY_TOOLS,
  DUNGEON_MESHI_ECOLOGICAL_TOOLS,
  ANCIENT_LABYRINTH_RELIC_TREASURES,
  LABYRINTH_TEN_PUZZLE_AND_TRAP_ARCHETYPES,
  LABYRINTH_TEN_PUZZLE_TRAP_LIST,
  LABYRINTH_EIGHTEEN_PUZZLE_AND_TRAP_ARCHETYPES,
  LABYRINTH_EIGHTEEN_PUZZLE_TRAP_LIST,
  DUNGEON_MESHI_ECOLOGICAL_PUZZLE_ARCHETYPES,
  DUNGEON_MESHI_ECOLOGICAL_PUZZLE_LIST,
  LABYRINTH_GAUNTLET_TRAP_ARCHETYPES,
  createLabyrinthTrapInstanceDef,
  buildLabyrinthTrap3DMesh,
  updateLabyrinthTrapKinematics,
  isTrapMechanismType,
  EXOTIC_COMPANIONS,
  EXOTIC_COMPANION_LIST,
  ALL_EIGHT_COMPANIONS,
  buildExoticCompanionUnit,
  resolveExoticCompanionRecruitment,
  DUNGEON_PUZZLES_AND_MECHANISMS,
  DUNGEON_PUZZLES_BY_ID,
  buildMechanism3DMesh,
  getMechanismGeometryCacheStats,
  DungeonMechanismController,
  resolvePuzzleInteraction,
  registerPuzzlesAndExoticCompanions,
};
