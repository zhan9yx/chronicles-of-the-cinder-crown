/**
 * @file src/domain/hunting/ApexMonsterEcologyService.js
 * Wave 8 Track B Round B7 (W8-B7-06):
 * Authoritative large monster ecological habitat, deterministic `ecology` PRNG migration,
 * physical ground clue tracking, WorldLootAvailability-gated rare subspecies spawning,
 * real-time part-break combat weakening, per-passport idempotent squad carving,
 * RegionDelta replication, and pure experienced 'ecology' Personal Travel Journal recording.
 *
 * Strictly zero external IP terms, zero Unicode emoji, zero spaced middle-dots,
 * zero Three.js/DOM dependencies, and zero static circular imports.
 */

import {
  assertValidIdentityId,
  computeDeterministicHash128,
  computeShortDigest,
  createEncounterId,
  createIdentityId,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  assertNoChecklistLeak,
  buildPersonalTravelJournalView,
} from '../../core/DiscoveryJournalRules.js';
import { createDefaultRewardCatalog } from '../../core/RewardCatalog.js';
import {
  TRADE_ELIGIBILITY,
  generateWorldLootAvailability,
  isRewardAvailableInWorld,
} from '../../core/WorldLootAvailability.js';
import { validateTextHygiene } from '../../contracts/validators.js';
import { createRuntimePackLoader } from '../../core/asset_runtime/RuntimePackLoader.js';
import { createPackRegistry } from '../../content/packs/PackRegistry.js';
import { createRegionRngStreams } from '../../world/generation/WorldRngStreams.js';
import { RegionDeltaStore } from '../../world/regions/RegionDeltaStore.js';

export const C11_BEAST_PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const C11_ARSENAL_PACK_ID = 'pack_c11_mh_mid_tier_forged_arsenal';
export const C8_SUBSPECIES_PACK_ID = 'pack_c8_mh_subspecies_and_endgame_gear';

export const CANONICAL_HUNTING_BIOMES = Object.freeze([
  'temperate_woodland',
  'alpine_snowline',
  'coastal_reef_bay',
  'dune_redrock',
  'volcanic_scorch',
  'swamp_mistwood',
  'underworld_deep_cavern',
  'steppe_canyon',
]);

export const CANONICAL_MIGRATION_STAGES = Object.freeze([
  'foraging_grounds',
  'watering_shoal',
  'roosting_ledge',
  'lair_sanctuary',
]);

export const MIGRATION_STAGE_LABELS_ZH = Object.freeze({
  foraging_grounds: '觅食区',
  watering_shoal: '饮水滩',
  roosting_ledge: '栖息岩架',
  lair_sanctuary: '巢穴深处',
});

export const ACTIVE_PATROL_CYCLE = Object.freeze([
  'foraging_grounds',
  'watering_shoal',
  'roosting_ledge',
]);

export const LIMPING_RETREAT_HP_RATIO_THRESHOLD = 0.25;

export const CANONICAL_TRACKING_CLUE_KINDS = Object.freeze([
  'footprint',
  'clawed_bark',
  'molted_husk',
  'crystal_secretion',
]);

export const TRACKING_CLUE_LABELS_ZH = Object.freeze({
  footprint: '深陷足迹',
  clawed_bark: '抓痕树皮与刮岩',
  molted_husk: '剥落蜕壳',
  crystal_secretion: '结晶分泌物',
});

export const CANONICAL_BREAKABLE_PART_SLOTS = Object.freeze([
  'head',
  'horn',
  'wing',
  'tail',
  'shell',
]);

export const PART_SLOT_LABELS_ZH = Object.freeze({
  head: '头部颅冠',
  horn: '额顶重角',
  wing: '翼膜飞羽',
  tail: '棘刃长尾',
  shell: '覆背重甲',
});

export const ECOLOGY_REGION_OP_KINDS = Object.freeze({
  SPAWNED: 'custom.ecology.beast.spawned',
  CLUE_INSPECTED: 'custom.ecology.beast.clue_inspected',
  MIGRATED: 'custom.ecology.beast.migrated',
  PART_BROKEN: 'custom.ecology.beast.part_broken',
  CARVED: 'custom.ecology.beast.carved',
  DEFEATED: 'custom.ecology.beast.defeated',
});

/**
 * 8 real C11 field tracking trace & nest assets (`pack_c11_mh_ecosystem_mid_tier_beasts`).
 */
export const C11_FIELD_TRACK_CATALOG = Object.freeze([
  Object.freeze({
    id: 'c11_mhb_trk_splitwood_boar_mudtracks',
    nameZh: '裂木猪泥爪印',
    nameEn: 'Splitwood Tusker Gouged Mud Tracks',
    biome: 'temperate_woodland',
    clueKind: 'footprint',
    secondaryClueKind: 'clawed_bark',
    sourceMonsterId: 'c11_mhb_mon_ironmane_splitwood_boar',
  }),
  Object.freeze({
    id: 'c11_mhb_trk_crest_lizard_molthusk',
    nameZh: '飞冠蜥棘皮蜕',
    nameEn: 'Frilled Lizard Shed Spiny Cuticle',
    biome: 'temperate_woodland',
    clueKind: 'molted_husk',
    secondaryClueKind: 'crystal_secretion',
    sourceMonsterId: 'c11_mhb_mon_venomthorn_crest_lizard',
  }),
  Object.freeze({
    id: 'c11_mhb_trk_tundra_wolf_iceboneden',
    nameZh: '雪原狼冰骨窝',
    nameEn: 'Frostfang Direwolf Ice-Bone Den',
    biome: 'alpine_snowline',
    clueKind: 'footprint',
    secondaryClueKind: 'clawed_bark',
    sourceMonsterId: 'c11_mhb_mon_frostfang_tundra_wolf',
  }),
  Object.freeze({
    id: 'c11_mhb_trk_reef_crab_shellmiddens',
    nameZh: '礁巨蟹碎壳滩',
    nameEn: 'Sawclaw Giantcrab Crushed-Shell Midden',
    biome: 'coastal_reef_bay',
    clueKind: 'molted_husk',
    secondaryClueKind: 'clawed_bark',
    sourceMonsterId: 'c11_mhb_mon_sawclaw_reef_giantcrab',
  }),
  Object.freeze({
    id: 'c11_mhb_trk_sickle_scorpion_funnelpit',
    nameZh: '镰尾蝎沙漏穴',
    nameEn: 'Sickle Scorpion Quicksand Funnel Pit',
    biome: 'dune_redrock',
    clueKind: 'crystal_secretion',
    secondaryClueKind: 'footprint',
    sourceMonsterId: 'c11_mhb_mon_sanddive_sickle_scorpion',
  }),
  Object.freeze({
    id: 'c11_mhb_trk_rollrock_slag_roost',
    nameZh: '滚岩兽熔渣巢',
    nameEn: 'Magmashell Beast Glowing Slag Roost',
    biome: 'volcanic_scorch',
    clueKind: 'crystal_secretion',
    secondaryClueKind: 'footprint',
    sourceMonsterId: 'c11_mhb_mon_magmashell_rollrock_beast',
  }),
  Object.freeze({
    id: 'c11_mhb_trk_venomsilk_cocoon_hollow',
    nameZh: '毒丝蛛茧丝窟',
    nameEn: 'Biolume Spider Glowing Silk Hollow',
    biome: 'underworld_deep_cavern',
    clueKind: 'crystal_secretion',
    secondaryClueKind: 'molted_husk',
    sourceMonsterId: 'c11_mhb_mon_biolume_venomsilk_spider',
  }),
  Object.freeze({
    id: 'c11_mhb_trk_strike_eagle_cliffeyrie',
    nameZh: '扑击雕崖骨巢',
    nameEn: 'Ironplume Eagle High-Crag Bone Eyrie',
    biome: 'steppe_canyon',
    clueKind: 'clawed_bark',
    secondaryClueKind: 'molted_husk',
    sourceMonsterId: 'c11_mhb_mon_ironplume_strike_eagle',
  }),
]);

/**
 * 8 real C11 carved monster part relic assets (`pack_c11_mh_ecosystem_mid_tier_beasts`), 1 per biome.
 */
export const C11_CARVED_PART_CATALOG = Object.freeze([
  Object.freeze({
    id: 'c11_mhb_prt_maul_bear_padhide',
    nameZh: '重锤熊厚掌革',
    nameEn: 'Mossback Maul-Bear Callused Padhide',
    biome: 'temperate_woodland',
    polityId: 'marches_ironthorn',
    rarityTier: 2,
    partSlot: 'shell',
    sourceMonsterId: 'c11_mhb_mon_mossback_maul_bear',
  }),
  Object.freeze({
    id: 'c11_mhb_prt_boulder_armadillo_rimeshell',
    nameZh: '霜甲犰冰棱壳',
    nameEn: 'Rimeplate Armadillo Glacial Carapace',
    biome: 'alpine_snowline',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 2,
    partSlot: 'shell',
    sourceMonsterId: 'c11_mhb_mon_rimeplate_boulder_armadillo',
  }),
  Object.freeze({
    id: 'c11_mhb_prt_sawclaw_crab_pincerplate',
    nameZh: '锯螯蟹巨钳甲',
    nameEn: 'Sawclaw Giantcrab Serrated Pincer Plate',
    biome: 'coastal_reef_bay',
    polityId: 'kingdom_greyharbor_south',
    rarityTier: 2,
    partSlot: 'shell',
    sourceMonsterId: 'c11_mhb_mon_sawclaw_reef_giantcrab',
  }),
  Object.freeze({
    id: 'c11_mhb_prt_ramhorn_drake_redhorn',
    nameZh: '撞角龙红岩角',
    nameEn: 'Ramhorn Drake Tempered Redrock Horn',
    biome: 'dune_redrock',
    polityId: 'neutral_clockwork_relic_expedition',
    rarityTier: 3,
    partSlot: 'horn',
    sourceMonsterId: 'c11_mhb_mon_redrock_ramhorn_drake',
  }),
  Object.freeze({
    id: 'c11_mhb_prt_firejet_lizard_flamesac',
    nameZh: '喷火蜥炎喉囊',
    nameEn: 'Firejet Salamander Volatile Flame Sac',
    biome: 'volcanic_scorch',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 2,
    partSlot: 'head',
    sourceMonsterId: 'c11_mhb_mon_ashthroat_firejet_salamander',
  }),
  Object.freeze({
    id: 'c11_mhb_prt_mimic_mantis_jadeblade',
    nameZh: '拟态螳翠镰刃',
    nameEn: 'Mimic Mantis Translucent Jade Scythe',
    biome: 'swamp_mistwood',
    polityId: 'neutral_mistfen_apothecary_coven',
    rarityTier: 3,
    partSlot: 'wing',
    sourceMonsterId: 'c11_mhb_mon_mistwood_mimic_mantis',
  }),
  Object.freeze({
    id: 'c11_mhb_prt_burrow_beetle_amethystback',
    nameZh: '掘地虫紫晶背',
    nameEn: 'Burrow Beetle Amethyst Dorsal Cluster',
    biome: 'underworld_deep_cavern',
    polityId: 'commonwealth_copperanvil',
    rarityTier: 2,
    partSlot: 'shell',
    sourceMonsterId: 'c11_mhb_mon_crystalback_burrow_beetle',
  }),
  Object.freeze({
    id: 'c11_mhb_prt_gallop_beast_thunderhorn',
    nameZh: '奔雷兽蓄电角',
    nameEn: 'Thunderhoof Charger Conductive Spiral Horn',
    biome: 'steppe_canyon',
    polityId: 'neutral_steppe_nomad_khanate',
    rarityTier: 3,
    partSlot: 'horn',
    sourceMonsterId: 'c11_mhb_mon_thunderhoof_gallop_beast',
  }),
]);

export const BIOME_DEFAULT_CARVED_PART_ID = Object.freeze({
  temperate_woodland: 'c11_mhb_prt_maul_bear_padhide',
  alpine_snowline: 'c11_mhb_prt_boulder_armadillo_rimeshell',
  coastal_reef_bay: 'c11_mhb_prt_sawclaw_crab_pincerplate',
  dune_redrock: 'c11_mhb_prt_ramhorn_drake_redhorn',
  volcanic_scorch: 'c11_mhb_prt_firejet_lizard_flamesac',
  swamp_mistwood: 'c11_mhb_prt_mimic_mantis_jadeblade',
  underworld_deep_cavern: 'c11_mhb_prt_burrow_beetle_amethystback',
  steppe_canyon: 'c11_mhb_prt_gallop_beast_thunderhorn',
});

/**
 * 4-clue physical trace mapping per biome -> real C11 `c11_mhb_trk_*` asset IDs.
 */
export const BIOME_CLUE_ASSET_MAP = Object.freeze({
  temperate_woodland: Object.freeze({
    footprint: 'c11_mhb_trk_splitwood_boar_mudtracks',
    clawed_bark: 'c11_mhb_trk_splitwood_boar_mudtracks',
    molted_husk: 'c11_mhb_trk_crest_lizard_molthusk',
    crystal_secretion: 'c11_mhb_trk_crest_lizard_molthusk',
  }),
  alpine_snowline: Object.freeze({
    footprint: 'c11_mhb_trk_tundra_wolf_iceboneden',
    clawed_bark: 'c11_mhb_trk_tundra_wolf_iceboneden',
    molted_husk: 'c11_mhb_trk_strike_eagle_cliffeyrie',
    crystal_secretion: 'c11_mhb_trk_tundra_wolf_iceboneden',
  }),
  coastal_reef_bay: Object.freeze({
    footprint: 'c11_mhb_trk_reef_crab_shellmiddens',
    clawed_bark: 'c11_mhb_trk_reef_crab_shellmiddens',
    molted_husk: 'c11_mhb_trk_reef_crab_shellmiddens',
    crystal_secretion: 'c11_mhb_trk_venomsilk_cocoon_hollow',
  }),
  dune_redrock: Object.freeze({
    footprint: 'c11_mhb_trk_sickle_scorpion_funnelpit',
    clawed_bark: 'c11_mhb_trk_strike_eagle_cliffeyrie',
    molted_husk: 'c11_mhb_trk_sickle_scorpion_funnelpit',
    crystal_secretion: 'c11_mhb_trk_sickle_scorpion_funnelpit',
  }),
  volcanic_scorch: Object.freeze({
    footprint: 'c11_mhb_trk_rollrock_slag_roost',
    clawed_bark: 'c11_mhb_trk_rollrock_slag_roost',
    molted_husk: 'c11_mhb_trk_rollrock_slag_roost',
    crystal_secretion: 'c11_mhb_trk_rollrock_slag_roost',
  }),
  swamp_mistwood: Object.freeze({
    footprint: 'c11_mhb_trk_splitwood_boar_mudtracks',
    clawed_bark: 'c11_mhb_trk_crest_lizard_molthusk',
    molted_husk: 'c11_mhb_trk_crest_lizard_molthusk',
    crystal_secretion: 'c11_mhb_trk_venomsilk_cocoon_hollow',
  }),
  underworld_deep_cavern: Object.freeze({
    footprint: 'c11_mhb_trk_venomsilk_cocoon_hollow',
    clawed_bark: 'c11_mhb_trk_venomsilk_cocoon_hollow',
    molted_husk: 'c11_mhb_trk_venomsilk_cocoon_hollow',
    crystal_secretion: 'c11_mhb_trk_venomsilk_cocoon_hollow',
  }),
  steppe_canyon: Object.freeze({
    footprint: 'c11_mhb_trk_strike_eagle_cliffeyrie',
    clawed_bark: 'c11_mhb_trk_strike_eagle_cliffeyrie',
    molted_husk: 'c11_mhb_trk_strike_eagle_cliffeyrie',
    crystal_secretion: 'c11_mhb_trk_rollrock_slag_roost',
  }),
});

/**
 * 32 C11 Mid-Tier Ecological Hunting Beasts (`pack_c11_mh_ecosystem_mid_tier_beasts`),
 * cross-linked 1-to-1 with `C11_THIRTY_TWO_MONSTER_SLUGS` in `pack_c11_mh_mid_tier_forged_arsenal`.
 */
const RAW_C11_MID_TIER_BEASTS = [
  ['c11_mhb_mon_ironmane_splitwood_boar', 'ironmane_woodsplitter_boar', '铁鬃裂木猪', 'Iron-Mane Splitwood Tusker', 'temperate_woodland', 'concord_emerald_bough', 1, 'fire', 'horn'],
  ['c11_mhb_mon_venomthorn_crest_lizard', 'venomthorn_crest_lizard', '毒棘飞冠蜥', 'Venom-Thorn Frilled Stalker Lizard', 'temperate_woodland', 'concord_emerald_bough', 1, 'frost', 'head'],
  ['c11_mhb_mon_mossback_maul_bear', 'mossback_maul_bear', '青苔重锤熊', 'Mossback Knuckle-Maul Bear', 'temperate_woodland', 'marches_ironthorn', 2, 'fire', 'shell'],
  ['c11_mhb_mon_twintail_gale_weasel', 'twintail_sicklewind_weasel', '双尾镰风鼬', 'Twin-Tail Gale Sickle Weasel', 'temperate_woodland', 'concord_emerald_bough', 2, 'lightning', 'tail'],

  ['c11_mhb_mon_frostfang_tundra_wolf', 'icefang_tundra_wolf', '冰牙雪原狼', 'Frost-Fang Tundra Direwolf', 'alpine_snowline', 'commonwealth_copperanvil', 2, 'fire', 'head'],
  ['c11_mhb_mon_rimeplate_boulder_armadillo', 'frostshell_boulder_armadillo', '霜甲滚石犰', 'Rime-Plate Boulder Armadillo', 'alpine_snowline', 'commonwealth_copperanvil', 2, 'blunt', 'shell'],
  ['c11_mhb_mon_chillcrest_white_ape', 'frostcrest_whitefur_ape', '寒冠白毛猿', 'Chill-Crest Snowpeak White Ape', 'alpine_snowline', 'neutral_astral_monastic_order', 3, 'fire', 'horn'],
  ['c11_mhb_mon_snowpeak_hooktalon_vulture', 'snowpeak_hooktalon_vulture', '雪峰钩爪鹫', 'Snowpeak Hook-Talon Crag Vulture', 'alpine_snowline', 'neutral_astral_monastic_order', 2, 'flashbang', 'wing'],

  ['c11_mhb_mon_sawclaw_reef_giantcrab', 'sawclaw_reef_crab', '锯螯礁巨蟹', 'Saw-Claw Reef Bastion Giantcrab', 'coastal_reef_bay', 'kingdom_greyharbor_south', 2, 'lightning', 'shell'],
  ['c11_mhb_mon_voltfin_tiger_landshark', 'voltfin_tiger_shark', '电鳍虎纹鲨', 'Volt-Fin Tiger Shoal Landshark', 'coastal_reef_bay', 'kingdom_greyharbor_south', 3, 'frost', 'tail'],
  ['c11_mhb_mon_saltcrust_waterjet_beast', 'saltcrust_spout_beast', '盐壳喷水兽', 'Salt-Crust Hydrojet Sea-Beast', 'coastal_reef_bay', 'kingdom_greyharbor_south', 1, 'lightning', 'shell'],
  ['c11_mhb_mon_coral_thornback_turtle', 'coralspine_turtle', '珊瑚刺背龟', 'Coral-Spire Thornback Reef Turtle', 'coastal_reef_bay', 'kingdom_greyharbor_south', 2, 'blunt', 'shell'],

  ['c11_mhb_mon_sanddive_sickle_scorpion', 'sanddive_sickletail_scorpion', '沙潜镰尾蝎', 'Sand-Dive Sickle Stinger Scorpion', 'dune_redrock', 'neutral_clockwork_relic_expedition', 2, 'frost', 'tail'],
  ['c11_mhb_mon_redrock_ramhorn_drake', 'redrock_ramhorn_drake', '红岩撞角龙', 'Red-Rock Battering Ramhorn Drake', 'dune_redrock', 'neutral_clockwork_relic_expedition', 3, 'frost', 'horn'],
  ['c11_mhb_mon_goldscale_rattle_python', 'goldscale_rattle_python', '金鳞响尾蟒', 'Gold-Scale Rattle Canyon Python', 'dune_redrock', 'neutral_steppe_nomad_khanate', 2, 'earplugs', 'tail'],
  ['c11_mhb_mon_thermgale_wingsand_ray', 'hotwind_wing_sandray', '热风翼沙鳐', 'Thermal-Gale Winged Sand-Ray', 'dune_redrock', 'neutral_clockwork_relic_expedition', 1, 'water', 'wing'],

  ['c11_mhb_mon_magmashell_rollrock_beast', 'moltenshell_lavaroller', '熔壳滚岩兽', 'Magma-Shell Slag Roller Beast', 'volcanic_scorch', 'commonwealth_copperanvil', 2, 'water', 'shell'],
  ['c11_mhb_mon_ashthroat_firejet_salamander', 'ashflame_spitter_salamander', '灰烬喷火蜥', 'Ash-Throat Flamejet Salamander', 'volcanic_scorch', 'commonwealth_copperanvil', 2, 'frost', 'head'],
  ['c11_mhb_mon_obsidian_bonecrush_hound', 'obsidian_bonecrusher_hound', '黑曜碎骨犬', 'Obsidian Bone-Crusher Pack Hound', 'volcanic_scorch', 'marches_ironthorn', 1, 'blunt', 'head'],
  ['c11_mhb_mon_sulfur_twinhorn_bull', 'sulfursmoke_bighorn_ox', '硫烟双角牛', 'Sulfur-Plume Twinhorn Crater Bull', 'volcanic_scorch', 'marches_ironthorn', 3, 'frost', 'horn'],

  ['c11_mhb_mon_venomsac_bellow_toad', 'venomsac_bellow_toad', '毒囊鼓腹蛙', 'Venom-Sac Bellowing Bog Toad', 'swamp_mistwood', 'neutral_mistfen_apothecary_coven', 1, 'lightning', 'head'],
  ['c11_mhb_mon_mudarmor_gator_tortoise', 'mudarmor_gator_tortoise', '泥铠鳄龟兽', 'Mud-Armor Snapping Gator Tortoise', 'swamp_mistwood', 'neutral_mistfen_apothecary_coven', 2, 'fire', 'shell'],
  ['c11_mhb_mon_mistwood_mimic_mantis', 'mistwood_mimic_mantis', '雾林拟态螳', 'Mistwood Leaf-Mimic Scythe Mantis', 'swamp_mistwood', 'neutral_mistfen_apothecary_coven', 3, 'fire', 'wing'],
  ['c11_mhb_mon_miasma_bonespike_newt', 'miasma_bonespike_salamander', '瘴气骨刺鲵', 'Miasma Bone-Spike Marsh Newt', 'swamp_mistwood', 'neutral_mistfen_apothecary_coven', 2, 'wind', 'tail'],

  ['c11_mhb_mon_crystalback_burrow_beetle', 'crystalback_burrower_beetle', '晶背掘地虫', 'Crystal-Back Subterranean Burrow Beetle', 'underworld_deep_cavern', 'commonwealth_copperanvil', 2, 'pickaxe', 'shell'],
  ['c11_mhb_mon_blind_hookclaw_olm', 'blind_hookclaw_olm', '盲眼钩爪螈', 'Blind Hook-Claw Cavern Olm', 'underworld_deep_cavern', 'neutral_astral_monastic_order', 2, 'lightning', 'tail'],
  ['c11_mhb_mon_biolume_venomsilk_spider', 'glowsilk_venom_spider', '荧光毒丝蛛', 'Biolume Venom-Silk Cavern Spider', 'underworld_deep_cavern', 'marches_ironthorn', 2, 'fire', 'shell'],
  ['c11_mhb_mon_lodestone_rockplate_beast', 'lodestone_cragplate_beast', '吸铁岩甲兽', 'Lodestone Magnetic Rockplate Beast', 'underworld_deep_cavern', 'commonwealth_copperanvil', 3, 'water', 'shell'],

  ['c11_mhb_mon_thunderhoof_gallop_beast', 'thunderhoof_stormcharger', '雷蹄奔雷兽', 'Thunder-Hoof Steppe Charger Beast', 'steppe_canyon', 'neutral_steppe_nomad_khanate', 3, 'frost', 'horn'],
  ['c11_mhb_mon_ironplume_strike_eagle', 'ironfeather_swoop_eagle', '铁羽扑击雕', 'Iron-Plume Canyon Strike Eagle', 'steppe_canyon', 'neutral_steppe_nomad_khanate', 2, 'lightning', 'wing'],
  ['c11_mhb_mon_crimsonmane_crag_lion', 'crimsonmane_crag_lion', '赤鬃裂岩狮', 'Crimson-Mane Canyon Crag Lion', 'steppe_canyon', 'kingdom_morningstar', 3, 'frost', 'head'],
  ['c11_mhb_mon_windblade_horned_drake', 'windblade_horned_wyvern', '风刃角龙兽', 'Wind-Blade Horned Canyon Drake', 'steppe_canyon', 'neutral_steppe_nomad_khanate', 3, 'fire', 'horn'],
];

export const C11_MID_TIER_BEAST_CATALOG = Object.freeze(
  RAW_C11_MID_TIER_BEASTS.map(
    ([id, forgeSlug, nameZh, nameEn, biome, polityId, rarityTier, weaknessElement, primaryPartSlot]) =>
      Object.freeze({
        id,
        packId: C11_BEAST_PACK_ID,
        tierClass: 'mid_tier_biome',
        isRareSubspecies: false,
        forgeSlug,
        nameZh,
        nameEn,
        biome,
        polityId,
        rarityTier,
        weaknessElement,
        primaryPartSlot,
        carvedPartAssetId: BIOME_DEFAULT_CARVED_PART_ID[biome],
        clueAssetByKind: BIOME_CLUE_ASSET_MAP[biome],
        baseMaxHp: rarityTier === 1 ? 360 : rarityTier === 2 ? 520 : 680,
        basePartPoise: rarityTier === 1 ? 75 : rarityTier === 2 ? 105 : 135,
      })
  )
);

export const C11_MONSTER_SLUG_TO_BEAST_ID = Object.freeze(
  Object.fromEntries(C11_MID_TIER_BEAST_CATALOG.map((b) => [b.forgeSlug, b.id]))
);

/**
 * 16 C8 Rare Subspecies & Endgame Triads (`pack_c8_mh_subspecies_and_endgame_gear`).
 * ThreatTier 'S' -> T3 (`rarityTier: 3`), ThreatTier 'SS'/'SSS' -> T4 (`rarityTier: 4`),
 * strictly gated per world seed via `WorldLootAvailability`.
 */
const RAW_C8_SUBSPECIES_TRIADS = [
  ['storm_azurewyvern', '雷暴苍翼龙', 'Stormwing Azure Wyvern', 'c8_end_part_storm_azurewyvern', '苍翼蓄电膜', 'c8_end_gear_storm_azurewyvern', 'steppe_canyon', 'thunderhead_sky_crags', 'neutral_steppe_nomad_khanate', 'SS', 4, 'ice_slashing', 'wing'],
  ['rediron_moltencrab', '赤铁熔甲蟹', 'Rediron Molten-Shell Crab', 'c8_end_part_rediron_moltencrab', '赤铁巨蟹螯', 'c8_end_gear_rediron_moltencrab', 'coastal_reef_bay', 'hydrothermal_magma_vent', 'kingdom_greyharbor_south', 'S', 3, 'water_ice_bludgeoning', 'shell'],
  ['frostbone_archmammoth', '霜骸古猛犸', 'Frostbone Arch-Mammoth', 'c8_end_part_frostbone_archmammoth', '霜骸弯巨牙', 'c8_end_gear_frostbone_archmammoth', 'alpine_snowline', 'polar_glacier_graveyard', 'commonwealth_copperanvil', 'SS', 4, 'fire_bludgeoning', 'horn'],
  ['venomfog_plumeserpent', '毒雾飞羽蛇', 'Venomfog Plumed Serpent', 'c8_end_part_venomfog_plumeserpent', '飞蛇剧毒囊', 'c8_end_gear_venomfog_plumeserpent', 'swamp_mistwood', 'miasma_sinkhole_canopy', 'neutral_mistfen_apothecary_coven', 'S', 3, 'fire_piercing', 'head'],
  ['prismhorn_monocular', '晶角独目兽', 'Prismhorn Monocular Beast', 'c8_end_part_prismhorn_monocular', '独目折光角', 'c8_end_gear_prismhorn_monocular', 'underworld_deep_cavern', 'refraction_quartz_abyss', 'neutral_astral_monastic_order', 'SS', 4, 'bludgeoning_thunder', 'horn'],
  ['embermane_flamelion', '烬鬃炎狮兽', 'Embermane Flame-Crag Lion', 'c8_end_part_embermane_flamelion', '炎狮燃火鬃', 'c8_end_gear_embermane_flamelion', 'volcanic_scorch', 'cinder_ash_caldera', 'marches_ironthorn', 'S', 3, 'water_slashing', 'head'],
  ['silvercrest_galehawk', '银冠裂风鹰', 'Silvercrest Gale-Rift Hawk', 'c8_end_part_silvercrest_galehawk', '银冠破风翎', 'c8_end_gear_silvercrest_galehawk', 'alpine_snowline', 'stratosphere_ice_ridge', 'neutral_astral_monastic_order', 'S', 3, 'thunder_piercing', 'tail'],
  ['abyssjaw_lanternwhale', '渊颚灯笼鲸', 'Abyssjaw Lantern Leviathan', 'c8_end_part_abyssjaw_lanternwhale', '渊鲸诱光须', 'c8_end_gear_abyssjaw_lanternwhale', 'coastal_reef_bay', 'hadal_bioluminescent_trench', 'kingdom_greyharbor_south', 'SS', 4, 'thunder_piercing', 'head'],
  ['jadeplate_pangolord', '翠甲穿山兽', 'Jadeplate Emerald Pangolord', 'c8_end_part_jadeplate_pangolord', '翠甲叠鳞片', 'c8_end_gear_jadeplate_pangolord', 'temperate_woodland', 'emerald_vein_karst', 'concord_emerald_bough', 'S', 3, 'bludgeoning_thunder', 'shell'],
  ['thunderhoof_violetstag', '雷蹄紫角鹿', 'Thunderhoof Violet-Antler Stag', 'c8_end_part_thunderhoof_violetstag', '紫鹿引雷角', 'c8_end_gear_thunderhoof_violetstag', 'steppe_canyon', 'fulgurite_violet_steppe', 'neutral_steppe_nomad_khanate', 'S', 3, 'ice_bludgeoning', 'horn'],
  ['obsidian_magmaape', '黑曜熔拳猿', 'Obsidian Magma-Fist Ape', 'c8_end_part_obsidian_magmaape', '熔拳黑曜甲', 'c8_end_gear_obsidian_magmaape', 'volcanic_scorch', 'basalt_lava_chasm', 'commonwealth_copperanvil', 'SS', 4, 'ice_bludgeoning', 'shell'],
  ['quicksand_goldmantis', '流沙金镰虫', 'Quicksand Gold-Scythe Mantis', 'c8_end_part_quicksand_goldmantis', '金镰锯齿刃', 'c8_end_gear_quicksand_goldmantis', 'dune_redrock', 'sunken_gold_erg', 'neutral_clockwork_relic_expedition', 'S', 3, 'ice_sonic_slashing', 'wing'],
  ['rimefeather_nightstrigid', '凝霜夜枭兽', 'Rimefeather Night-Strigid Beast', 'c8_end_part_rimefeather_nightstrigid', '夜枭无声羽', 'c8_end_gear_rimefeather_nightstrigid', 'temperate_woodland', 'polar_night_taiga', 'concord_emerald_bough', 'S', 3, 'fire_slashing', 'wing'],
  ['starfall_prismdrake', '星陨晶脊龙', 'Starfall Prism-Spine Drake', 'c8_end_part_starfall_prismdrake', '星陨龙晶核', 'c8_end_gear_starfall_prismdrake', 'underworld_deep_cavern', 'starfall_crater_leyline', 'neutral_astral_monastic_order', 'SSS', 4, 'bludgeoning_dragon', 'shell'],
  ['blackmire_polyboa', '黑沼多头蟒', 'Blackmire Multi-Headed Boa', 'c8_end_part_blackmire_polyboa', '黑沼再生皮', 'c8_end_gear_blackmire_polyboa', 'swamp_mistwood', 'tar_bog_abyssal_fen', 'neutral_mistfen_apothecary_coven', 'SS', 4, 'fire_slashing', 'tail'],
  ['galewing_dunefish', '飓翼沙海鳐', 'Galewing Dune-Glider Ray', 'c8_end_part_galewing_dunefish', '沙鳐浮空鳍', 'c8_end_gear_galewing_dunefish', 'dune_redrock', 'tempest_dune_basin', 'neutral_clockwork_relic_expedition', 'S', 3, 'ice_slashing', 'wing'],
];

export const C8_RARE_PART_CATALOG = Object.freeze(
  RAW_C8_SUBSPECIES_TRIADS.map(
    ([slug, monsterNameZh, _mEn, partId, partNameZh, gearId, biome, _hab, polityId, threatTier, rarityTier, _weak, primaryPartSlot]) =>
      Object.freeze({
        id: partId,
        endgameSpeciesSlug: slug,
        nameZh: partNameZh,
        biome,
        polityId,
        threatTier,
        rarityTier,
        partSlot: primaryPartSlot,
        sourceMonsterId: `c8_end_${slug}`,
        sourceMonsterNameZh: monsterNameZh,
        forgesGearId: gearId,
      })
  )
);

export const C8_SUBSPECIES_BEAST_CATALOG = Object.freeze(
  RAW_C8_SUBSPECIES_TRIADS.map(
    ([slug, nameZh, nameEn, partId, partNameZh, gearId, biome, subspeciesHabitatBiome, polityId, threatTier, rarityTier, weaknessElement, primaryPartSlot]) =>
      Object.freeze({
        id: `c8_end_${slug}`,
        packId: C8_SUBSPECIES_PACK_ID,
        tierClass: 'rare_subspecies',
        isRareSubspecies: true,
        endgameSpeciesSlug: slug,
        nameZh,
        nameEn,
        biome,
        subspeciesHabitatBiome,
        polityId,
        threatTier,
        rarityTier,
        weaknessElement,
        primaryPartSlot,
        carvedPartAssetId: partId,
        carvedPartNameZh: partNameZh,
        endgameGearAssetId: gearId,
        clueAssetByKind: BIOME_CLUE_ASSET_MAP[biome],
        baseMaxHp: threatTier === 'SSS' ? 1480 : threatTier === 'SS' ? 1160 : 920,
        basePartPoise: threatTier === 'SSS' ? 230 : threatTier === 'SS' ? 190 : 160,
      })
  )
);

const ALL_BEASTS_BY_ID = new Map(
  [...C11_MID_TIER_BEAST_CATALOG, ...C8_SUBSPECIES_BEAST_CATALOG].map((b) => [b.id, b])
);

const ALL_PARTS_BY_ID = new Map(
  [...C11_CARVED_PART_CATALOG, ...C8_RARE_PART_CATALOG].map((p) => [p.id, p])
);

const ALL_TRACKS_BY_ID = new Map(C11_FIELD_TRACK_CATALOG.map((t) => [t.id, t]));

function round2(n) {
  return Math.round(Number(n) * 100) / 100;
}

function deepCloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) deepFreeze(value[i], seen);
    return Object.freeze(value);
  }
  for (const key of Object.keys(value)) deepFreeze(value[key], seen);
  return Object.freeze(value);
}

/**
 * Builds the master catalog slice feeding `generateWorldLootAvailability()` so every world seed
 * deterministically draws a genuine partial subset of T3/T4 rare subspecies while preserving
 * base V20 dual-line (slow-life + adventure) guarantees.
 */
export function buildSubspeciesWorldAvailabilityCatalog() {
  const baseEntries = createDefaultRewardCatalog().listAll();
  const subspeciesEntries = C8_SUBSPECIES_BEAST_CATALOG.map((spec) =>
    Object.freeze({
      rewardId: spec.id,
      category: 'armor_relic',
      subtype: 'subspecies_habitat_trophy',
      rarityTier: spec.rarityTier,
      line: 'adventure',
      binding: 'tradable',
      provenanceEligible: true,
    })
  );
  return Object.freeze([...baseEntries, ...subspeciesEntries]);
}

/**
 * Computes deterministic per-world loot & rare subspecies availability for `worldSeed`.
 */
export function computeWorldSubspeciesAvailability(params = {}) {
  const worldSeed =
    typeof params.worldSeed === 'string' && params.worldSeed.trim().length > 0
      ? params.worldSeed.trim()
      : typeof params.worldSeed === 'number' && Number.isFinite(params.worldSeed)
        ? String(params.worldSeed)
        : 'CINDER-7042-CROWN';

  return generateWorldLootAvailability({
    worldSeed,
    worldId: params.worldId,
    worldMode: params.worldMode || 'free_random',
    subsetRatios: params.subsetRatios,
    masterCatalog: params.masterCatalog || buildSubspeciesWorldAvailabilityCatalog(),
  });
}

function matchesWeaknessDamage(damageType, weaknessElement) {
  if (typeof damageType !== 'string' || typeof weaknessElement !== 'string') return false;
  const d = damageType.trim().toLowerCase();
  const w = weaknessElement.trim().toLowerCase();
  if (!d || !w) return false;
  if (d === w || d.includes(w) || w.includes(d)) return true;
  if (d === 'ice' && w.includes('frost')) return true;
  if (d === 'frost' && w.includes('ice')) return true;
  if (d === 'thunder' && w.includes('lightning')) return true;
  if (d === 'lightning' && w.includes('thunder')) return true;
  if (d === 'bludgeoning' && w.includes('blunt')) return true;
  if (d === 'blunt' && w.includes('bludgeoning')) return true;
  return false;
}

function buildBaselineCombatMoveProfile(spec) {
  return {
    tailSweepRadiusMeters: spec.isRareSubspecies ? 5.2 : 4.2,
    tailVenomFlingEnabled: true,
    breathStability: 1.0,
    chargeImpactMultiplier: 1.0,
    aerialHoverDurationSec: spec.isRareSubspecies ? 8.0 : 6.0,
    gustKnockbackMeters: spec.isRareSubspecies ? 4.0 : 2.8,
    shellArmorMitigation: spec.isRareSubspecies ? 0.38 : 0.28,
    rollCrushSpeedMultiplier: 1.0,
    roarStaggerRadiusMeters: spec.isRareSubspecies ? 9.0 : 6.5,
    senseAlertRadiusMeters: 16.0,
    activeMoveDebuffs: [],
  };
}

function applyRealTimePartBreakWeakening(moveProfile, partSlot) {
  let debuffCode = 'part_weakened';
  let summaryZh = '部位受损，动作衔接迟缓';

  if (partSlot === 'tail') {
    moveProfile.tailSweepRadiusMeters = round2(moveProfile.tailSweepRadiusMeters * 0.5);
    moveProfile.tailVenomFlingEnabled = false;
    debuffCode = 'tail_severed_sweep_reduced';
    summaryZh = '断尾：扫尾攻击半径减半且无法甩射尾刺毒液';
  } else if (partSlot === 'horn') {
    moveProfile.breathStability = round2(moveProfile.breathStability * 0.52);
    moveProfile.chargeImpactMultiplier = round2(moveProfile.chargeImpactMultiplier * 0.62);
    debuffCode = 'horn_shattered_breath_unstable';
    summaryZh = '破角：吐息与导能聚束稳定度大幅下降，冲撞破势削弱';
  } else if (partSlot === 'wing') {
    moveProfile.aerialHoverDurationSec = round2(moveProfile.aerialHoverDurationSec * 0.45);
    moveProfile.gustKnockbackMeters = round2(moveProfile.gustKnockbackMeters * 0.5);
    debuffCode = 'wing_torn_glide_curtailed';
    summaryZh = '破翼：滞空滑翔时间与振翼风压推退距离显著缩减';
  } else if (partSlot === 'shell') {
    moveProfile.shellArmorMitigation = round2(moveProfile.shellArmorMitigation * 0.35);
    moveProfile.rollCrushSpeedMultiplier = round2(moveProfile.rollCrushSpeedMultiplier * 0.7);
    debuffCode = 'shell_cracked_mitigation_dropped';
    summaryZh = '碎甲：外层重壳减伤大幅滑落，翻滚碾压移速受限';
  } else if (partSlot === 'head') {
    moveProfile.roarStaggerRadiusMeters = round2(moveProfile.roarStaggerRadiusMeters * 0.55);
    moveProfile.senseAlertRadiusMeters = round2(moveProfile.senseAlertRadiusMeters * 0.65);
    debuffCode = 'head_concussed_roar_dampened';
    summaryZh = '破头：咆哮震慑半径与索敌警觉范围明显收缩';
  }

  if (!moveProfile.activeMoveDebuffs.includes(debuffCode)) {
    moveProfile.activeMoveDebuffs.push(debuffCode);
  }

  return { debuffCode, summaryZh };
}

export class ApexMonsterEcologyService {
  /**
   * @param {object} [options]
   * @param {string} [options.worldId]
   * @param {string} [options.worldName='晨星四国大陆']
   * @param {string} [options.worldSeed='CINDER-7042-CROWN']
   * @param {string} [options.worldMode='free_random']
   * @param {number} [options.generatorVersion=1]
   * @param {Partial<Record<'T2'|'T3'|'T4', number>>} [options.subsetRatios]
   * @param {object} [options.worldLootAvailability]
   * @param {RegionDeltaStore} [options.regionDeltaStore]
   * @param {import('../../content/packs/PackRegistry.js').PackRegistry} [options.packRegistry]
   * @param {import('../../content/packs/PackLoader.js').PackLoader} [options.packLoader]
   * @param {() => number} [options.nowMs]
   * @param {() => string} [options.nowUtcFn]
   */
  constructor(options = {}) {
    this.worldSeed =
      typeof options.worldSeed === 'string' && options.worldSeed.trim().length > 0
        ? options.worldSeed.trim()
        : 'CINDER-7042-CROWN';
    this.worldMode =
      typeof options.worldMode === 'string' && options.worldMode.trim().length > 0
        ? options.worldMode.trim()
        : 'free_random';
    this.generatorVersion =
      Number.isInteger(options.generatorVersion) && options.generatorVersion >= 1
        ? options.generatorVersion
        : 1;
    this.worldName =
      typeof options.worldName === 'string' && options.worldName.trim().length > 0
        ? options.worldName.trim()
        : '晨星四国大陆';

    this.worldId = isValidIdentityId(options.worldId, 'world')
      ? options.worldId
      : createIdentityId('world', {
          deterministicSeed: `apex_ecology_world:${this.worldSeed}:${this.worldMode}`,
        });

    this.originWorldDigest = computeShortDigest(this.worldSeed, 4);

    this._nowMs = typeof options.nowMs === 'function' ? options.nowMs : () => Date.now();
    this._nowUtcFn =
      typeof options.nowUtcFn === 'function'
        ? options.nowUtcFn
        : () => new Date(this._nowMs()).toISOString();

    this.worldLootAvailability =
      options.worldLootAvailability ||
      computeWorldSubspeciesAvailability({
        worldSeed: this.worldSeed,
        worldId: this.worldId,
        worldMode: this.worldMode,
        subsetRatios: options.subsetRatios,
      });

    this.regionDeltaStore =
      options.regionDeltaStore ||
      new RegionDeltaStore({
        worldId: this.worldId,
        nowMs: this._nowMs,
      });

    this._packRegistry = options.packRegistry || null;
    this._packLoader = options.packLoader || null;

    /** @type {Map<string, object>} regionToken -> cached 6-stream RNG bundle */
    this._rngBundlesByRegion = new Map();
    /** @type {Map<string, object>} huntInstanceId -> live hunt state */
    this._huntsById = new Map();
    /** @type {Map<string, object>} carveNodeId -> field carve node state */
    this._carveNodesById = new Map();
    /** @type {Map<string, Map<string, number>>} passportId -> Map<partAssetId, quantity> */
    this._carvedMaterialsByPassport = new Map();
    /** @type {Map<string, Array<object>>} passportId -> experienced ecology journal raw entries */
    this._journalEntriesByPassport = new Map();

    this._spawnSeq = 0;
    this._clueSeq = 0;
    this._carveNodeSeq = 0;
  }

  /**
   * Lazy-loads `pack_c11_mh_ecosystem_mid_tier_beasts` and `pack_c8_mh_subspecies_and_endgame_gear`
   * through `PackRegistry` + `PackLoader` and verifies 100% 1-to-1 asset ID parity across all
   * 32 C11 beasts, 8 field tracks, 8 mid-tier carved parts, 16 C8 subspecies, and 16 C8 rare parts.
   */
  async verifyAndHydratePacks(externalPackLoader = null) {
    const ownsLoader = !externalPackLoader && !this._packLoader;
    const registry = this._packRegistry || createPackRegistry();
    const loader = externalPackLoader || this._packLoader || createRuntimePackLoader({ registry });

    try {
      const [c11Record, c8Record] = await Promise.all([
        loader.loadPack(C11_BEAST_PACK_ID),
        loader.loadPack(C8_SUBSPECIES_PACK_ID),
      ]);

      const c11Ids = new Set(c11Record.entries.map((e) => e.id));
      const c8Ids = new Set(c8Record.entries.map((e) => e.id));

      const missingIds = [];
      for (const b of C11_MID_TIER_BEAST_CATALOG) {
        if (!c11Ids.has(b.id)) missingIds.push(b.id);
      }
      for (const t of C11_FIELD_TRACK_CATALOG) {
        if (!c11Ids.has(t.id)) missingIds.push(t.id);
      }
      for (const p of C11_CARVED_PART_CATALOG) {
        if (!c11Ids.has(p.id)) missingIds.push(p.id);
      }
      for (const s of C8_SUBSPECIES_BEAST_CATALOG) {
        if (!c8Ids.has(s.id)) missingIds.push(s.id);
      }
      for (const rp of C8_RARE_PART_CATALOG) {
        if (!c8Ids.has(rp.id)) missingIds.push(rp.id);
      }

      return Object.freeze({
        ok: missingIds.length === 0,
        c11PackEntryCount: c11Record.entries.length,
        c8PackEntryCount: c8Record.entries.length,
        verifiedMidTierBeastCount: C11_MID_TIER_BEAST_CATALOG.length,
        verifiedTrackAssetCount: C11_FIELD_TRACK_CATALOG.length,
        verifiedMidTierPartCount: C11_CARVED_PART_CATALOG.length,
        verifiedSubspeciesBeastCount: C8_SUBSPECIES_BEAST_CATALOG.length,
        verifiedRarePartCount: C8_RARE_PART_CATALOG.length,
        missingIds: Object.freeze(missingIds),
      });
    } finally {
      if (ownsLoader) {
        loader.dispose();
      }
    }
  }

  getMonsterCatalogEntry(monsterId) {
    return ALL_BEASTS_BY_ID.get(monsterId) || null;
  }

  getPartCatalogEntry(partAssetId) {
    return ALL_PARTS_BY_ID.get(partAssetId) || null;
  }

  getTrackCatalogEntry(trackAssetId) {
    return ALL_TRACKS_BY_ID.get(trackAssetId) || null;
  }

  /**
   * Checks whether a C8 `T3/T4` rare subspecies inhabits this world's deterministic
   * `WorldLootAvailability` subset. C11 mid-tier beasts always return `true` for their biome.
   */
  isMonsterAvailableInWorld(monsterId) {
    const spec = ALL_BEASTS_BY_ID.get(monsterId);
    if (!spec) return false;
    if (!spec.isRareSubspecies) return true;

    return (
      isRewardAvailableInWorld(this.worldLootAvailability, spec.id) ||
      isRewardAvailableInWorld(this.worldLootAvailability, spec.endgameGearAssetId) ||
      isRewardAvailableInWorld(this.worldLootAvailability, spec.carvedPartAssetId)
    );
  }

  /**
   * Lists the deterministic subset of C8 `T3/T4` rare subspecies inhabiting this world seed.
   */
  getWorldInhabitingSubspecies() {
    return Object.freeze(
      C8_SUBSPECIES_BEAST_CATALOG.filter((spec) => this.isMonsterAvailableInWorld(spec.id))
    );
  }

  /**
   * Returns all beasts active in `biome` for the current world seed:
   * 100% of that biome's C11 mid-tier beasts + only those C8 rare subspecies enabled by `WorldLootAvailability`.
   */
  getAvailableBeastsForBiome(biome) {
    if (!CANONICAL_HUNTING_BIOMES.includes(biome)) {
      return Object.freeze([]);
    }
    const midTier = C11_MID_TIER_BEAST_CATALOG.filter((b) => b.biome === biome);
    const subspecies = C8_SUBSPECIES_BEAST_CATALOG.filter(
      (s) => s.biome === biome && this.isMonsterAvailableInWorld(s.id)
    );
    return Object.freeze([...midTier, ...subspecies]);
  }

  _getOrCreateRegionRngBundle({ regionId, domainId = 0, floorId = 0 }) {
    const key = `${domainId}:${floorId}:${regionId}`;
    if (!this._rngBundlesByRegion.has(key)) {
      this._rngBundlesByRegion.set(
        key,
        createRegionRngStreams({
          worldSeed: this.worldSeed,
          generatorVersion: this.generatorVersion,
          domainId,
          floorId,
          regionId,
        })
      );
    }
    return this._rngBundlesByRegion.get(key);
  }

  /**
   * Returns current draw counts for a region's 6 RNG streams so tests can verify
   * strict orthogonality (only `ecology` or forked entity sub-streams are used).
   */
  getRegionRngDrawCounts(regionId, domainId = 0, floorId = 0) {
    const bundle = this._getOrCreateRegionRngBundle({ regionId, domainId, floorId });
    return bundle.snapshotDrawCounts();
  }

  /**
   * Deterministically spawns a hunting beast in a partitioned region using a forked `ecology`
   * sub-stream, generating its 4-stage migration route (`foraging_grounds -> watering_shoal ->
   * roosting_ledge -> lair_sanctuary`), physical C11 ground clues, and 5 breakable anatomical parts.
   */
  spawnHuntingBeast(params = {}) {
    const regionId =
      typeof params.regionId === 'string' && params.regionId.trim().length > 0
        ? params.regionId.trim()
        : 'reg_hunting_frontier_01';
    const domainId = Number.isInteger(params.domainId) ? params.domainId : 0;
    const floorId = Number.isInteger(params.floorId) ? params.floorId : 0;
    const gameSeconds = Math.max(0, Number(params.gameSeconds ?? 0));

    let spec = null;
    if (typeof params.monsterId === 'string' && params.monsterId.trim().length > 0) {
      spec = ALL_BEASTS_BY_ID.get(params.monsterId.trim());
      if (!spec) {
        return Object.freeze({
          ok: false,
          code: 'UNKNOWN_MONSTER_ID',
          message: `Unknown monsterId "${params.monsterId}"`,
        });
      }
      if (!this.isMonsterAvailableInWorld(spec.id)) {
        return Object.freeze({
          ok: false,
          code: 'SUBSPECIES_NOT_IN_WORLD_ECOLOGY_SUBSET',
          message: `Rare subspecies "${spec.id}" does not inhabit world "${this.worldId}" (${this.originWorldDigest})`,
        });
      }
    } else {
      const targetBiome = CANONICAL_HUNTING_BIOMES.includes(params.biome)
        ? params.biome
        : 'temperate_woodland';
      const candidates = this.getAvailableBeastsForBiome(targetBiome);
      const regionRng = this._getOrCreateRegionRngBundle({ regionId, domainId, floorId });
      const pickerRng = regionRng.forkEntityStream(
        'ecology',
        `biome_spawn_pick:${targetBiome}:${this._spawnSeq + 1}`
      );
      spec = pickerRng.pick(candidates);
    }

    this._spawnSeq += 1;
    const instanceSlot =
      typeof params.spawnSlotKey === 'string' && params.spawnSlotKey.trim().length > 0
        ? params.spawnSlotKey.trim()
        : `slot_${this._spawnSeq}`;

    const huntHash = computeDeterministicHash128(
      `cinder:hunt:v1|w=${this.worldId}|r=${regionId}|m=${spec.id}|s=${instanceSlot}`
    );
    const huntInstanceId = `hunt_${huntHash.slice(0, 18)}`;
    const encounterId = createEncounterId({
      deterministicSeed: `apex_hunt_enc:${this.worldId}:${huntInstanceId}`,
    });

    const regionRng = this._getOrCreateRegionRngBundle({ regionId, domainId, floorId });
    const beastEcologyRng = regionRng.forkEntityStream('ecology', `${spec.id}:${instanceSlot}`);

    const migrationRoute = {};
    const stageOffsets = [
      ['foraging_grounds', -48, 48, -48, 48],
      ['watering_shoal', 55, 130, -35, 65],
      ['roosting_ledge', -120, -45, 50, 135],
      ['lair_sanctuary', 95, 185, 95, 185],
    ];

    for (const [stageId, minX, maxX, minZ, maxZ] of stageOffsets) {
      const x = round2(beastEcologyRng.nextRange(minX, maxX));
      const z = round2(beastEcologyRng.nextRange(minZ, maxZ));
      const y = stageId === 'roosting_ledge' ? round2(beastEcologyRng.nextRange(14, 28)) : round2(beastEcologyRng.nextRange(0, 6));
      migrationRoute[stageId] = {
        stageId,
        stageLabelZh: MIGRATION_STAGE_LABELS_ZH[stageId],
        zoneId: `${regionId}::${stageId}`,
        position: { x, y, z },
      };
    }

    const lairAnchor = {
      lairId: `lair_${huntHash.slice(0, 14)}`,
      zoneId: migrationRoute.lair_sanctuary.zoneId,
      nestAssetId: spec.clueAssetByKind.footprint,
      position: { ...migrationRoute.lair_sanctuary.position },
    };

    const partsBySlot = {};
    for (const slot of CANONICAL_BREAKABLE_PART_SLOTS) {
      const isPrimary = slot === spec.primaryPartSlot;
      const maxPartPoise = isPrimary
        ? spec.basePartPoise
        : Math.round(spec.basePartPoise * 0.85);
      partsBySlot[slot] = {
        partSlot: slot,
        labelZh: PART_SLOT_LABELS_ZH[slot],
        isPrimaryWeakPart: isPrimary,
        maxPartPoise,
        accumulatedPoiseDamage: 0,
        broken: false,
        brokenAtGameSeconds: null,
        carvedPartAssetId: spec.carvedPartAssetId,
        severedDropNodeId: null,
        moveDebuffCode: null,
      };
    }

    const clues = [];
    for (let i = 0; i < CANONICAL_TRACKING_CLUE_KINDS.length; i += 1) {
      const clueKind = CANONICAL_TRACKING_CLUE_KINDS[i];
      const stageKey = CANONICAL_MIGRATION_STAGES[Math.min(i, 2)];
      const anchorPos = migrationRoute[stageKey].position;
      const clueObj = this._buildGroundClue({
        huntInstanceId,
        spec,
        clueKind,
        stageId: stageKey,
        zoneId: migrationRoute[stageKey].zoneId,
        position: {
          x: round2(anchorPos.x + beastEcologyRng.nextRange(-6, 6)),
          y: anchorPos.y,
          z: round2(anchorPos.z + beastEcologyRng.nextRange(-6, 6)),
        },
        pointsToStageId: ACTIVE_PATROL_CYCLE[(i + 1) % ACTIVE_PATROL_CYCLE.length],
        gameSeconds,
      });
      clues.push(clueObj);
    }

    const eligiblePassportIds = Array.isArray(params.partyPassportIds)
      ? params.partyPassportIds.map((pid) => assertValidIdentityId(pid, 'passport', 'partyPassportId'))
      : null;

    const huntState = {
      huntInstanceId,
      encounterId,
      worldId: this.worldId,
      regionKey: {
        worldId: this.worldId,
        domainId,
        floorId,
        regionId,
      },
      monsterId: spec.id,
      monsterNameZh: spec.nameZh,
      monsterNameEn: spec.nameEn,
      packId: spec.packId,
      biome: spec.biome,
      polityId: spec.polityId,
      isRareSubspecies: spec.isRareSubspecies,
      rarityTier: spec.rarityTier,
      weaknessElement: spec.weaknessElement,
      primaryPartSlot: spec.primaryPartSlot,
      carvedPartAssetId: spec.carvedPartAssetId,
      maxHp: spec.baseMaxHp,
      currentHp: spec.baseMaxHp,
      status: 'active',
      locomotionState: 'patrolling',
      isLimping: false,
      patrolIndex: 0,
      currentStage: 'foraging_grounds',
      currentZoneId: migrationRoute.foraging_grounds.zoneId,
      currentPosition: { ...migrationRoute.foraging_grounds.position },
      lairAnchor,
      migrationRoute,
      combatMoveProfile: buildBaselineCombatMoveProfile(spec),
      partsBySlot,
      clues,
      inspectedCluesByPassport: new Map(),
      eligiblePassportIds: eligiblePassportIds ? new Set(eligiblePassportIds) : null,
      spawnedDropNodeIds: [],
      ecologyRng: beastEcologyRng,
      createdAtGameSeconds: gameSeconds,
      updatedAtGameSeconds: gameSeconds,
    };

    this._huntsById.set(huntInstanceId, huntState);

    const deltaPatch = this.regionDeltaStore.appendOperation(huntState.regionKey, {
      kind: ECOLOGY_REGION_OP_KINDS.SPAWNED,
      entityId: huntInstanceId,
      gameSeconds,
      payload: {
        ecologyEvent: 'ecology.beast.spawned',
        huntInstanceId,
        encounterId,
        monsterId: spec.id,
        monsterNameZh: spec.nameZh,
        biome: spec.biome,
        isRareSubspecies: spec.isRareSubspecies,
        rarityTier: spec.rarityTier,
        currentStage: huntState.currentStage,
        currentZoneId: huntState.currentZoneId,
        lairZoneId: lairAnchor.zoneId,
        clueAssetIds: clues.map((c) => c.traceAssetId),
      },
    });

    return deepFreeze({
      ok: true,
      huntInstanceId,
      encounterId,
      hunt: this.getHuntSnapshot(huntInstanceId),
      regionDeltaPatch: deltaPatch,
    });
  }

  _buildGroundClue({
    huntInstanceId,
    spec,
    clueKind,
    stageId,
    zoneId,
    position,
    pointsToStageId,
    gameSeconds,
  }) {
    this._clueSeq += 1;
    const clueHash = computeDeterministicHash128(
      `cinder:clue:v1|h=${huntInstanceId}|k=${clueKind}|seq=${this._clueSeq}`
    );
    const traceAssetId = spec.clueAssetByKind[clueKind];
    const trackMeta = ALL_TRACKS_BY_ID.get(traceAssetId);
    return {
      clueId: `clue_${clueHash.slice(0, 16)}`,
      huntInstanceId,
      monsterId: spec.id,
      clueKind,
      clueLabelZh: TRACKING_CLUE_LABELS_ZH[clueKind],
      traceAssetId,
      traceAssetNameZh: trackMeta ? trackMeta.nameZh : traceAssetId,
      stageId,
      zoneId,
      position,
      pointsToStageId,
      createdAtGameSeconds: gameSeconds,
    };
  }

  getHuntSnapshot(huntInstanceId) {
    const h = this._huntsById.get(huntInstanceId);
    if (!h) return null;
    return deepFreeze({
      huntInstanceId: h.huntInstanceId,
      encounterId: h.encounterId,
      worldId: h.worldId,
      regionKey: deepCloneJson(h.regionKey),
      monsterId: h.monsterId,
      monsterNameZh: h.monsterNameZh,
      monsterNameEn: h.monsterNameEn,
      packId: h.packId,
      biome: h.biome,
      polityId: h.polityId,
      isRareSubspecies: h.isRareSubspecies,
      rarityTier: h.rarityTier,
      weaknessElement: h.weaknessElement,
      primaryPartSlot: h.primaryPartSlot,
      carvedPartAssetId: h.carvedPartAssetId,
      maxHp: h.maxHp,
      currentHp: h.currentHp,
      hpRatio: round2(h.currentHp / h.maxHp),
      status: h.status,
      locomotionState: h.locomotionState,
      isLimping: h.isLimping,
      currentStage: h.currentStage,
      currentStageLabelZh: MIGRATION_STAGE_LABELS_ZH[h.currentStage],
      currentZoneId: h.currentZoneId,
      currentPosition: deepCloneJson(h.currentPosition),
      lairAnchor: deepCloneJson(h.lairAnchor),
      migrationRoute: deepCloneJson(h.migrationRoute),
      combatMoveProfile: deepCloneJson(h.combatMoveProfile),
      partsBySlot: deepCloneJson(h.partsBySlot),
      clues: deepCloneJson(h.clues),
      spawnedDropNodeIds: [...h.spawnedDropNodeIds],
    });
  }

  /**
   * Inspects a physical ground tracking clue (`footprint`, `clawed_bark`, `molted_husk`,
   * `crystal_secretion`). Idempotent per `(passportId, clueId)`.
   * Progressively reveals:
   * - Stage 1 (1 clue): species identity & migration trail direction
   * - Stage 2 (2 clues): exact current habitat zone (`foraging_grounds` / `watering_shoal` / `roosting_ledge` / `lair_sanctuary`)
   * - Stage 3 (3+ clues): anatomical weak-point slots, elemental/tool counter, and lair coordinates
   */
  inspectTrackingClue(params = {}) {
    const hunt = this._huntsById.get(params.huntInstanceId);
    if (!hunt) {
      return Object.freeze({ ok: false, code: 'HUNT_NOT_FOUND', message: 'Hunt instance not found' });
    }
    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    if (params.actorId !== undefined && params.actorId !== null) {
      assertValidIdentityId(params.actorId, 'actor', 'actorId');
    }

    const clue = hunt.clues.find((c) => c.clueId === params.clueId);
    if (!clue) {
      return Object.freeze({ ok: false, code: 'CLUE_NOT_FOUND', message: 'Tracking clue not found' });
    }

    const gameSeconds = Math.max(0, Number(params.gameSeconds ?? hunt.updatedAtGameSeconds));
    let inspectedSet = hunt.inspectedCluesByPassport.get(passportId);
    if (!inspectedSet) {
      inspectedSet = new Set();
      hunt.inspectedCluesByPassport.set(passportId, inspectedSet);
    }

    const alreadyInspected = inspectedSet.has(clue.clueId);
    if (!alreadyInspected) {
      inspectedSet.add(clue.clueId);
    }

    const intelLevel = Math.min(3, inspectedSet.size);
    const intelReport = {
      huntInstanceId: hunt.huntInstanceId,
      clueId: clue.clueId,
      clueKind: clue.clueKind,
      traceAssetId: clue.traceAssetId,
      intelLevel,
      idempotentReplay: alreadyInspected,
      revealsDirection: intelLevel >= 1,
      revealsCurrentZone: intelLevel >= 2,
      revealsWeaknessParts: intelLevel >= 3,
      speciesNameZh: hunt.monsterNameZh,
      trailHeadingStage: clue.pointsToStageId,
      ...(intelLevel >= 2
        ? {
            currentStage: hunt.currentStage,
            currentStageLabelZh: MIGRATION_STAGE_LABELS_ZH[hunt.currentStage],
            currentZoneId: hunt.currentZoneId,
            isLimping: hunt.isLimping,
          }
        : {}),
      ...(intelLevel >= 3
        ? {
            primaryWeakPartSlot: hunt.primaryPartSlot,
            weaknessElement: hunt.weaknessElement,
            breakablePartSlots: [...CANONICAL_BREAKABLE_PART_SLOTS],
            lairZoneId: hunt.lairAnchor.zoneId,
          }
        : {}),
    };

    let deltaPatch = null;
    if (!alreadyInspected) {
      deltaPatch = this.regionDeltaStore.appendOperation(hunt.regionKey, {
        kind: ECOLOGY_REGION_OP_KINDS.CLUE_INSPECTED,
        entityId: clue.clueId,
        passportId,
        ...(params.actorId ? { actorId: params.actorId } : {}),
        gameSeconds,
        payload: {
          ecologyEvent: 'ecology.beast.clue_inspected',
          huntInstanceId: hunt.huntInstanceId,
          monsterId: hunt.monsterId,
          clueId: clue.clueId,
          clueKind: clue.clueKind,
          traceAssetId: clue.traceAssetId,
          intelLevel,
        },
      });

      this._recordExperiencedEcologyJournal({
        passportId,
        hunt,
        noteZh:
          intelLevel >= 3
            ? `循${clue.traceAssetNameZh}查明${hunt.monsterNameZh}栖于${MIGRATION_STAGE_LABELS_ZH[hunt.currentStage]}，其${PART_SLOT_LABELS_ZH[hunt.primaryPartSlot]}畏惧${hunt.weaknessElement}攻势。`
            : `在野外检视${clue.traceAssetNameZh}，辨认出${hunt.monsterNameZh}迁徙留下的新鲜痕迹。`,
      });
    }

    return deepFreeze({
      ok: true,
      intel: intelReport,
      regionDeltaPatch: deltaPatch,
    });
  }

  /**
   * Advances deterministic cross-zone migration (`foraging_grounds -> watering_shoal -> roosting_ledge`).
   * Limping beasts (`currentHp / maxHp < 0.25`) retreat directly to `lair_sanctuary` and hold there.
   */
  advanceMigrationStep(params = {}) {
    const hunt = this._huntsById.get(params.huntInstanceId);
    if (!hunt) {
      return Object.freeze({ ok: false, code: 'HUNT_NOT_FOUND', message: 'Hunt instance not found' });
    }
    if (hunt.status === 'defeated') {
      return Object.freeze({
        ok: false,
        code: 'BEAST_ALREADY_DEFEATED',
        message: 'Defeated monster cannot migrate',
      });
    }

    const gameSeconds = Math.max(hunt.updatedAtGameSeconds, Number(params.gameSeconds ?? hunt.updatedAtGameSeconds + 120));
    const fromStage = hunt.currentStage;
    const fromZoneId = hunt.currentZoneId;

    let toStage;
    let migrationReason = params.reason || 'circadian_patrol_cycle';

    if (hunt.currentHp / hunt.maxHp < LIMPING_RETREAT_HP_RATIO_THRESHOLD) {
      hunt.isLimping = true;
      hunt.locomotionState = 'limping_retreat';
      toStage = 'lair_sanctuary';
      migrationReason = 'limping_retreat_under_25pct';
    } else if (params.targetStage && CANONICAL_MIGRATION_STAGES.includes(params.targetStage)) {
      toStage = params.targetStage;
    } else {
      hunt.patrolIndex = (hunt.patrolIndex + 1) % ACTIVE_PATROL_CYCLE.length;
      toStage = ACTIVE_PATROL_CYCLE[hunt.patrolIndex];
      hunt.locomotionState = 'patrolling';
    }

    const targetNode = hunt.migrationRoute[toStage];
    hunt.currentStage = toStage;
    hunt.currentZoneId = targetNode.zoneId;
    hunt.currentPosition = { ...targetNode.position };
    hunt.updatedAtGameSeconds = gameSeconds;

    const spec = ALL_BEASTS_BY_ID.get(hunt.monsterId);
    const trailKind = hunt.isLimping
      ? 'crystal_secretion'
      : hunt.ecologyRng.pick(CANONICAL_TRACKING_CLUE_KINDS);
    const freshClue = this._buildGroundClue({
      huntInstanceId: hunt.huntInstanceId,
      spec,
      clueKind: trailKind,
      stageId: fromStage,
      zoneId: fromZoneId,
      position: { ...hunt.migrationRoute[fromStage].position },
      pointsToStageId: toStage,
      gameSeconds,
    });
    hunt.clues.push(freshClue);

    const deltaPatch = this.regionDeltaStore.appendOperation(hunt.regionKey, {
      kind: ECOLOGY_REGION_OP_KINDS.MIGRATED,
      entityId: hunt.huntInstanceId,
      gameSeconds,
      payload: {
        ecologyEvent: 'ecology.beast.migrated',
        huntInstanceId: hunt.huntInstanceId,
        monsterId: hunt.monsterId,
        fromStage,
        fromZoneId,
        toStage,
        toZoneId: targetNode.zoneId,
        isLimping: hunt.isLimping,
        locomotionState: hunt.locomotionState,
        migrationReason,
        spawnedTrailClueId: freshClue.clueId,
        spawnedTrailAssetId: freshClue.traceAssetId,
      },
    });

    return deepFreeze({
      ok: true,
      fromStage,
      toStage,
      isLimping: hunt.isLimping,
      locomotionState: hunt.locomotionState,
      spawnedTrailClue: freshClue,
      hunt: this.getHuntSnapshot(hunt.huntInstanceId),
      regionDeltaPatch: deltaPatch,
    });
  }

  /**
   * Authoritatively applies hit & part-stance damage to `head` | `horn` | `wing` | `tail` | `shell`,
   * triggering real-time combat move weakening, spawning carveable drop nodes, triggering `< 25%`
   * limping retreat to `lair_sanctuary`, and emitting ordered `RegionDelta` patches.
   */
  applyPartDamage(params = {}) {
    const hunt = this._huntsById.get(params.huntInstanceId);
    if (!hunt) {
      return Object.freeze({ ok: false, code: 'HUNT_NOT_FOUND', message: 'Hunt instance not found' });
    }
    if (hunt.status === 'defeated') {
      return Object.freeze({
        ok: false,
        code: 'BEAST_ALREADY_DEFEATED',
        message: 'Monster has already been defeated',
      });
    }

    const partSlot = params.partSlot;
    if (!CANONICAL_BREAKABLE_PART_SLOTS.includes(partSlot)) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_PART_SLOT',
        message: `partSlot must be one of: ${CANONICAL_BREAKABLE_PART_SLOTS.join(', ')}`,
      });
    }

    const passportId =
      params.passportId !== undefined && params.passportId !== null
        ? assertValidIdentityId(params.passportId, 'passport', 'passportId')
        : null;
    const actorId =
      params.actorId !== undefined && params.actorId !== null
        ? assertValidIdentityId(params.actorId, 'actor', 'actorId')
        : null;

    const rawDamage = Math.max(0, Number(params.rawDamage ?? 0));
    const basePoise = Math.max(0, Number(params.poiseDamage ?? rawDamage * 0.6));
    const gameSeconds = Math.max(hunt.updatedAtGameSeconds, Number(params.gameSeconds ?? hunt.updatedAtGameSeconds + 1));

    const hitWeakness = matchesWeaknessDamage(params.damageType, hunt.weaknessElement);
    const part = hunt.partsBySlot[partSlot];
    const hpMultiplier =
      (hitWeakness ? 1.35 : 1.0) * (1 - hunt.combatMoveProfile.shellArmorMitigation * 0.5);
    const poiseMultiplier = (hitWeakness ? 1.5 : 1.0) * (part.isPrimaryWeakPart ? 1.2 : 1.0);

    const effectiveHpDamage = Math.max(0, Math.round(rawDamage * hpMultiplier));
    const effectivePoiseDamage = Math.max(0, Math.round(basePoise * poiseMultiplier));

    hunt.currentHp = Math.max(0, hunt.currentHp - effectiveHpDamage);
    part.accumulatedPoiseDamage += effectivePoiseDamage;
    hunt.updatedAtGameSeconds = gameSeconds;

    const regionOps = [];
    let partBrokenNow = false;
    let spawnedPartCarveNode = null;
    let moveDebuff = null;

    if (!part.broken && part.accumulatedPoiseDamage >= part.maxPartPoise) {
      part.broken = true;
      part.brokenAtGameSeconds = gameSeconds;
      partBrokenNow = true;

      moveDebuff = applyRealTimePartBreakWeakening(hunt.combatMoveProfile, partSlot);
      part.moveDebuffCode = moveDebuff.debuffCode;

      spawnedPartCarveNode = this._createCarveDropNode({
        hunt,
        nodeKind: partSlot === 'tail' ? 'severed_tail' : 'broken_part',
        partSlot,
        partAssetId: part.carvedPartAssetId,
        quantity: 1,
        gameSeconds,
      });
      part.severedDropNodeId = spawnedPartCarveNode.carveNodeId;

      regionOps.push({
        kind: ECOLOGY_REGION_OP_KINDS.PART_BROKEN,
        entityId: `${hunt.huntInstanceId}:${partSlot}`,
        ...(actorId ? { actorId } : {}),
        ...(passportId ? { passportId } : {}),
        gameSeconds,
        payload: {
          ecologyEvent: 'ecology.beast.part_broken',
          huntInstanceId: hunt.huntInstanceId,
          monsterId: hunt.monsterId,
          partSlot,
          partAssetId: part.carvedPartAssetId,
          carveNodeId: spawnedPartCarveNode.carveNodeId,
          moveDebuffCode: moveDebuff.debuffCode,
          combatMoveProfile: deepCloneJson(hunt.combatMoveProfile),
        },
      });
    }

    let triggeredLimpingRetreat = false;
    if (
      hunt.currentHp > 0 &&
      hunt.currentHp / hunt.maxHp < LIMPING_RETREAT_HP_RATIO_THRESHOLD &&
      hunt.currentStage !== 'lair_sanctuary'
    ) {
      const fromStage = hunt.currentStage;
      const fromZoneId = hunt.currentZoneId;
      hunt.isLimping = true;
      hunt.locomotionState = 'limping_retreat';
      hunt.currentStage = 'lair_sanctuary';
      hunt.currentZoneId = hunt.migrationRoute.lair_sanctuary.zoneId;
      hunt.currentPosition = { ...hunt.migrationRoute.lair_sanctuary.position };
      triggeredLimpingRetreat = true;

      const spec = ALL_BEASTS_BY_ID.get(hunt.monsterId);
      const retreatClue = this._buildGroundClue({
        huntInstanceId: hunt.huntInstanceId,
        spec,
        clueKind: 'crystal_secretion',
        stageId: fromStage,
        zoneId: fromZoneId,
        position: { ...hunt.migrationRoute[fromStage].position },
        pointsToStageId: 'lair_sanctuary',
        gameSeconds,
      });
      hunt.clues.push(retreatClue);

      regionOps.push({
        kind: ECOLOGY_REGION_OP_KINDS.MIGRATED,
        entityId: hunt.huntInstanceId,
        ...(actorId ? { actorId } : {}),
        ...(passportId ? { passportId } : {}),
        gameSeconds,
        payload: {
          ecologyEvent: 'ecology.beast.migrated',
          huntInstanceId: hunt.huntInstanceId,
          monsterId: hunt.monsterId,
          fromStage,
          fromZoneId,
          toStage: 'lair_sanctuary',
          toZoneId: hunt.currentZoneId,
          isLimping: true,
          locomotionState: 'limping_retreat',
          migrationReason: 'limping_retreat_under_25pct',
          spawnedTrailClueId: retreatClue.clueId,
          spawnedTrailAssetId: retreatClue.traceAssetId,
        },
      });
    }

    let spawnedCarcassNode = null;
    if (hunt.currentHp === 0) {
      hunt.status = 'defeated';
      hunt.locomotionState = 'defeated';
      spawnedCarcassNode = this._createCarveDropNode({
        hunt,
        nodeKind: 'main_carcass',
        partSlot: hunt.primaryPartSlot,
        partAssetId: hunt.carvedPartAssetId,
        quantity: 2,
        gameSeconds,
      });

      regionOps.push(
        {
          kind: ECOLOGY_REGION_OP_KINDS.DEFEATED,
          entityId: hunt.huntInstanceId,
          ...(actorId ? { actorId } : {}),
          ...(passportId ? { passportId } : {}),
          gameSeconds,
          payload: {
            ecologyEvent: 'ecology.beast.defeated',
            huntInstanceId: hunt.huntInstanceId,
            encounterId: hunt.encounterId,
            monsterId: hunt.monsterId,
            carcassNodeId: spawnedCarcassNode.carveNodeId,
            partAssetId: hunt.carvedPartAssetId,
          },
        },
        {
          kind: 'boss.defeated',
          entityId: hunt.huntInstanceId,
          ...(actorId ? { actorId } : {}),
          ...(passportId ? { passportId } : {}),
          gameSeconds,
          payload: {
            monsterId: hunt.monsterId,
            encounterId: hunt.encounterId,
            zoneId: hunt.currentZoneId,
          },
        }
      );
    }

    let deltaPatch = null;
    if (regionOps.length > 0) {
      deltaPatch = this.regionDeltaStore.appendOperations(hunt.regionKey, regionOps);
    }

    if (passportId && (partBrokenNow || hunt.currentHp === 0)) {
      const noteText =
        hunt.currentHp === 0
          ? `于${MIGRATION_STAGE_LABELS_ZH[hunt.currentStage]}成功讨伐${hunt.monsterNameZh}，记录其栖息习性与甲骨纹理。`
          : `激战中击破${hunt.monsterNameZh}的${PART_SLOT_LABELS_ZH[partSlot]}，${moveDebuff.summaryZh}。`;
      this._recordExperiencedEcologyJournal({
        passportId,
        hunt,
        noteZh: noteText,
      });
    }

    return deepFreeze({
      ok: true,
      huntInstanceId: hunt.huntInstanceId,
      partSlot,
      effectiveHpDamage,
      effectivePoiseDamage,
      hitWeakness,
      partBrokenNow,
      moveDebuff,
      triggeredLimpingRetreat,
      defeatedNow: hunt.currentHp === 0,
      spawnedPartCarveNode,
      spawnedCarcassNode,
      hunt: this.getHuntSnapshot(hunt.huntInstanceId),
      regionDeltaPatch: deltaPatch,
    });
  }

  _createCarveDropNode({ hunt, nodeKind, partSlot, partAssetId, quantity, gameSeconds }) {
    this._carveNodeSeq += 1;
    const nodeHash = computeDeterministicHash128(
      `cinder:carve_node:v1|h=${hunt.huntInstanceId}|k=${nodeKind}|s=${partSlot}|seq=${this._carveNodeSeq}`
    );
    const carveNodeId = `carve_${nodeHash.slice(0, 18)}`;
    const partMeta = ALL_PARTS_BY_ID.get(partAssetId);

    const node = {
      carveNodeId,
      huntInstanceId: hunt.huntInstanceId,
      encounterId: hunt.encounterId,
      regionKey: { ...hunt.regionKey },
      zoneId: hunt.currentZoneId,
      position: { ...hunt.currentPosition },
      nodeKind,
      partSlot,
      sourceMonsterId: hunt.monsterId,
      sourceMonsterNameZh: hunt.monsterNameZh,
      partAssetId,
      partNameZh: partMeta ? partMeta.nameZh : partAssetId,
      quantityPerHunter: quantity,
      createdAtGameSeconds: gameSeconds,
      carvedReceiptsByPassport: new Map(),
    };

    this._carveNodesById.set(carveNodeId, node);
    hunt.spawnedDropNodeIds.push(carveNodeId);

    return deepFreeze({
      carveNodeId: node.carveNodeId,
      huntInstanceId: node.huntInstanceId,
      nodeKind: node.nodeKind,
      partSlot: node.partSlot,
      partAssetId: node.partAssetId,
      partNameZh: node.partNameZh,
      quantityPerHunter: node.quantityPerHunter,
      zoneId: node.zoneId,
    });
  }

  /**
   * Authoritative per-`passportId` idempotent carving of a broken-part or main-carcass drop node.
   * - Each squad member (`passportId`) receives their single independent carve share once.
   * - Repeated attempts by the same `passportId` on the same `carveNodeId` return an idempotent
   *   replay with `grantedMaterials: []` and zero duplicate drops.
   */
  carveDropNode(params = {}) {
    const node = this._carveNodesById.get(params.carveNodeId);
    if (!node) {
      return Object.freeze({
        ok: false,
        code: 'CARVE_NODE_NOT_FOUND',
        message: `Carve node "${String(params.carveNodeId)}" not found`,
      });
    }

    const passportId = assertValidIdentityId(params.passportId, 'passport', 'passportId');
    const actorId =
      params.actorId !== undefined && params.actorId !== null
        ? assertValidIdentityId(params.actorId, 'actor', 'actorId')
        : null;

    const hunt = this._huntsById.get(node.huntInstanceId);
    if (hunt && hunt.eligiblePassportIds && !hunt.eligiblePassportIds.has(passportId)) {
      return Object.freeze({
        ok: false,
        code: 'PASSPORT_NOT_IN_HUNT_SQUAD',
        message: `Passport "${passportId}" is not an eligible squad member for hunt "${hunt.huntInstanceId}"`,
      });
    }

    if (node.carvedReceiptsByPassport.has(passportId)) {
      const priorReceipt = node.carvedReceiptsByPassport.get(passportId);
      return deepFreeze({
        ok: true,
        idempotentReplay: true,
        alreadyCarved: true,
        carveNodeId: node.carveNodeId,
        passportId,
        receipt: priorReceipt,
        grantedMaterials: [],
        regionDeltaPatch: null,
      });
    }

    const gameSeconds = Math.max(
      node.createdAtGameSeconds,
      Number(params.gameSeconds ?? node.createdAtGameSeconds + 2)
    );

    let bag = this._carvedMaterialsByPassport.get(passportId);
    if (!bag) {
      bag = new Map();
      this._carvedMaterialsByPassport.set(passportId, bag);
    }
    const prevQty = bag.get(node.partAssetId) || 0;
    bag.set(node.partAssetId, prevQty + node.quantityPerHunter);

    const grantedMaterial = Object.freeze({
      partAssetId: node.partAssetId,
      partNameZh: node.partNameZh,
      partSlot: node.partSlot,
      quantity: node.quantityPerHunter,
      sourceMonsterId: node.sourceMonsterId,
      sourceMonsterNameZh: node.sourceMonsterNameZh,
      sourceEncounterId: node.encounterId,
      originWorldId: this.worldId,
      originWorldDigest: this.originWorldDigest,
      tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    });

    const receiptHash = computeDeterministicHash128(
      `cinder:carve_rcpt:v1|n=${node.carveNodeId}|p=${passportId}`
    );
    const receipt = Object.freeze({
      carveReceiptId: `crcpt_${receiptHash.slice(0, 18)}`,
      carveNodeId: node.carveNodeId,
      huntInstanceId: node.huntInstanceId,
      encounterId: node.encounterId,
      passportId,
      partAssetId: node.partAssetId,
      quantity: node.quantityPerHunter,
      tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
      carvedAtGameSeconds: gameSeconds,
    });

    node.carvedReceiptsByPassport.set(passportId, receipt);

    const deltaPatch = this.regionDeltaStore.appendOperation(node.regionKey, {
      kind: ECOLOGY_REGION_OP_KINDS.CARVED,
      entityId: `${node.carveNodeId}:${passportId}`,
      passportId,
      ...(actorId ? { actorId } : {}),
      gameSeconds,
      payload: {
        ecologyEvent: 'ecology.beast.carved',
        carveNodeId: node.carveNodeId,
        huntInstanceId: node.huntInstanceId,
        monsterId: node.sourceMonsterId,
        partAssetId: node.partAssetId,
        partSlot: node.partSlot,
        quantity: node.quantityPerHunter,
        carveReceiptId: receipt.carveReceiptId,
      },
    });

    if (hunt) {
      this._recordExperiencedEcologyJournal({
        passportId,
        hunt,
        noteZh: `剥取获${node.partNameZh}（出自${node.sourceMonsterNameZh}的${PART_SLOT_LABELS_ZH[node.partSlot]}），质地完好可供炉火锻造。`,
      });
    }

    return deepFreeze({
      ok: true,
      idempotentReplay: false,
      alreadyCarved: false,
      carveNodeId: node.carveNodeId,
      passportId,
      receipt,
      grantedMaterials: [grantedMaterial],
      regionDeltaPatch: deltaPatch,
    });
  }

  /**
   * Returns a shallow frozen copy of `passportId`'s carved monster part balances.
   */
  getCarvedMaterialInventory(passportId) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const bag = this._carvedMaterialsByPassport.get(passportId);
    if (!bag) return Object.freeze({});
    return Object.freeze(Object.fromEntries(bag.entries()));
  }

  /**
   * Grants or deducts carved part materials on `passportId` (used by forging transactions).
   */
  adjustCarvedMaterialBalance(passportId, deltasByPartAssetId = {}) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    let bag = this._carvedMaterialsByPassport.get(passportId);
    if (!bag) {
      bag = new Map();
      this._carvedMaterialsByPassport.set(passportId, bag);
    }

    for (const [partId, deltaRaw] of Object.entries(deltasByPartAssetId)) {
      const delta = Math.trunc(Number(deltaRaw) || 0);
      const next = (bag.get(partId) || 0) + delta;
      if (next < 0) {
        return Object.freeze({
          ok: false,
          code: 'INSUFFICIENT_CARVED_PART_BALANCE',
          partAssetId: partId,
          available: bag.get(partId) || 0,
          required: Math.abs(delta),
        });
      }
    }

    for (const [partId, deltaRaw] of Object.entries(deltasByPartAssetId)) {
      const delta = Math.trunc(Number(deltaRaw) || 0);
      const next = (bag.get(partId) || 0) + delta;
      if (next === 0) {
        bag.delete(partId);
      } else {
        bag.set(partId, next);
      }
    }

    return Object.freeze({
      ok: true,
      balances: this.getCarvedMaterialInventory(passportId),
    });
  }

  _recordExperiencedEcologyJournal({ passportId, hunt, noteZh }) {
    const entry = {
      entryId: `eco_journal_${hunt.monsterId}`,
      category: 'ecology',
      titleZh: hunt.monsterNameZh,
      noteZh,
      originLabelZh: `亲历于${this.worldName}${MIGRATION_STAGE_LABELS_ZH[hunt.currentStage]}`,
      worldId: this.worldId,
      worldLabelZh: this.worldName,
      witnessPassportId: passportId,
      firstWitnessedAt: this._nowUtcFn(),
    };

    const hygiene = validateTextHygiene(entry, 'ecologyJournalEntry');
    if (!hygiene.ok) {
      throw new Error(`Ecology journal text hygiene error: ${hygiene.errors[0].message}`);
    }

    const leakCheck = assertNoChecklistLeak(entry);
    if (!leakCheck.ok) {
      throw new Error(`Ecology journal checklist leak blocked: ${leakCheck.violations.join('; ')}`);
    }

    const bucket = this._journalEntriesByPassport.get(passportId) || [];
    bucket.push(entry);
    this._journalEntriesByPassport.set(passportId, bucket);
  }

  /**
   * Projects `passportId`'s pure experienced `'ecology'` Personal Travel Journal view
   * and verifies `assertNoChecklistLeak(view).ok === true`.
   */
  getEcologyTravelJournalView(passportId, options = {}) {
    assertValidIdentityId(passportId, 'passport', 'passportId');
    const rawList = this._journalEntriesByPassport.get(passportId) || [];
    const view = buildPersonalTravelJournalView(rawList, {
      ...options,
      passportId,
      category: 'ecology',
    });
    const leakCheck = assertNoChecklistLeak(view);
    if (!leakCheck.ok) {
      throw new Error(`Ecology journal view failed assertNoChecklistLeak: ${leakCheck.violations.join('; ')}`);
    }
    return deepFreeze(view);
  }
}

export function createApexMonsterEcologyService(options = {}) {
  return new ApexMonsterEcologyService(options);
}
