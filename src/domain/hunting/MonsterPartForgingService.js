/**
 * @file src/domain/hunting/MonsterPartForgingService.js
 * Wave 8 Track B Round B7 (W8-B7-06):
 * Authoritative Monster-Part Forging Service connecting all 32 recipes from
 * `pack_c11_mh_mid_tier_forged_arsenal` and all 16 endgame recipes from
 * `pack_c8_mh_subspecies_and_endgame_gear` (48 monster-forged weapons & armors total).
 *
 * Guarantees:
 * - Consumes real C11 (`c11_mhb_prt_*`) and C8 (`c8_end_part_*`) carved part materials.
 * - Evaluates 2-piece & 4-piece Ecological Tactical Set mechanisms (wind-pressure footing,
 *   weakpoint poise acceleration, frost-mist stamina throttle, tremor block countershock,
 *   tidal-miasma steady wading) strictly clamped within `V19_ANTI_INFLATION_CAPS`.
 * - Mints unique `inst_*` `PortableItem` instances via `RewardGrantService` with full
 *   contract-validated `ProvenanceStamp` (hunting encounter origin, forging artisan,
 *   4-char mother-world seed digest), `tradeEligibility: 'tradeable_future'`, and
 *   automatic `ClaimBox` overflow fallback when inventory is full.
 *
 * Strictly zero external IP terms, zero Unicode emoji, zero spaced middle-dots,
 * zero Three.js/DOM dependencies, and zero static circular imports.
 */

import {
  assertValidIdentityId,
  computeDeterministicHash128,
  createEncounterId,
  createIdentityId,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  REWARD_POWER_BUDGET_CAPS,
  createDefaultRewardCatalog,
  formatProvenanceSummary,
  validateRewardDefinition,
  validateRewardPowerBudget,
} from '../../core/RewardCatalog.js';
import {
  TRADE_ELIGIBILITY,
  classifyRewardTradeEligibility,
} from '../../core/WorldLootAvailability.js';
import {
  validateProvenanceStamp,
  validateTextHygiene,
} from '../../contracts/validators.js';
import { createRuntimePackLoader } from '../../core/asset_runtime/RuntimePackLoader.js';
import { createPackRegistry } from '../../content/packs/PackRegistry.js';
import { V19_ANTI_INFLATION_CAPS } from '../rewards/MechanicAffixRegistry.js';
import {
  RewardGrantService,
  ensurePassportRewardSlices,
} from '../rewards/RewardGrantService.js';
import {
  BIOME_DEFAULT_CARVED_PART_ID,
  C8_SUBSPECIES_BEAST_CATALOG,
  C8_SUBSPECIES_PACK_ID,
  C11_ARSENAL_PACK_ID,
  C11_BEAST_PACK_ID,
  C11_MID_TIER_BEAST_CATALOG,
  C11_MONSTER_SLUG_TO_BEAST_ID,
} from './ApexMonsterEcologyService.js';

/**
 * 4 Grand Ecological Hunting Sets spanning all 8 biomes and all 48 forged weapons & armors.
 * Every set covers >= 5 distinct equipment slots so 2-piece and 4-piece bonuses activate
 * cleanly without slot collisions, while all stat modifiers clamp to `V19_ANTI_INFLATION_CAPS`.
 */
export const ECOLOGICAL_HUNTING_SETS = Object.freeze({
  set_gale_ridge_strider: Object.freeze({
    setId: 'set_gale_ridge_strider',
    nameZh: '疾风裂岭猎装',
    nameEn: 'Gale-Ridge Strider Panoply',
    biomes: Object.freeze(['steppe_canyon', 'dune_redrock']),
    twoPieceBonus: Object.freeze({
      tierPieces: 2,
      mechanicId: 'mech_hunt_2pc_wind_pressure_footing',
      nameZh: '风压稳足',
      summaryZh: '抵消大型飞兽振翼风压推退，强风走廊与流沙斜坡移动不减速。',
      tacticalFlags: Object.freeze({
        negatesWindPressureKnockback: true,
        galeAndSandMovePenaltyReductionPct: 100,
      }),
      oncePerTurn: false,
      selfTriggerAllowed: false,
      maxTriggerDepth: 1,
      statModifiers: Object.freeze({
        acBonus: 1,
      }),
    }),
    fourPieceBonus: Object.freeze({
      tierPieces: 4,
      mechanicId: 'mech_hunt_4pc_weakpoint_poise_accel',
      nameZh: '弱点部位破势加速',
      summaryZh: '命中已揭示的巨兽弱点部位时部位架势削减提高25%，每回合限触发一次强破势追击。',
      tacticalFlags: Object.freeze({
        weakpointPartPoiseMultiplier: 1.25,
        bonusPartBreakStaggerWindowSec: 1.5,
      }),
      oncePerTurn: true,
      selfTriggerAllowed: false,
      maxTriggerDepth: 1,
      statModifiers: Object.freeze({
        attackBonus: 1,
        poiseBreakTotal: 14,
        sustainedDpsUpliftPct: 5,
      }),
    }),
  }),

  set_frost_canopy_stalker: Object.freeze({
    setId: 'set_frost_canopy_stalker',
    nameZh: '寒雾林影猎装',
    nameEn: 'Frost-Canopy Stalker Panoply',
    biomes: Object.freeze(['alpine_snowline', 'temperate_woodland']),
    twoPieceBonus: Object.freeze({
      tierPieces: 2,
      mechanicId: 'mech_hunt_2pc_frost_mist_stamina_throttle',
      nameZh: '寒雾耐力节流',
      summaryZh: '寒雾、暴雪与密林低温地带翻滚及疾跑的耐力消耗降低25%，免受霜冻迟缓。',
      tacticalFlags: Object.freeze({
        dodgeAndSprintStaminaCostReductionPct: 25,
        resistsFrostSlow: true,
      }),
      oncePerTurn: false,
      selfTriggerAllowed: false,
      maxTriggerDepth: 1,
      statModifiers: Object.freeze({
        critChanceBonusPct: 3,
      }),
    }),
    fourPieceBonus: Object.freeze({
      tierPieces: 4,
      mechanicId: 'mech_hunt_4pc_silent_ambush_part_focus',
      nameZh: '敛息追猎破势',
      summaryZh: '潜行检视追踪线索不惊动栖息巨兽，首轮背侧或弱点打击附加受控破势加成。',
      tacticalFlags: Object.freeze({
        stealthClueInspectionSilent: true,
        ambushOpeningWeakpointPoiseBonusPct: 20,
      }),
      oncePerTurn: true,
      selfTriggerAllowed: false,
      maxTriggerDepth: 1,
      statModifiers: Object.freeze({
        damageBonus: 1,
        critChanceBonusPct: 4,
        poiseBreakTotal: 12,
        sustainedDpsUpliftPct: 5,
      }),
    }),
  }),

  set_molten_bastion_breaker: Object.freeze({
    setId: 'set_molten_bastion_breaker',
    nameZh: '熔岩镇岳重装',
    nameEn: 'Molten-Bastion Breaker Panoply',
    biomes: Object.freeze(['volcanic_scorch', 'underworld_deep_cavern']),
    twoPieceBonus: Object.freeze({
      tierPieces: 2,
      mechanicId: 'mech_hunt_2pc_tremor_block_countershock',
      nameZh: '震地格挡反震',
      summaryZh: '架盾或重兵招架巨兽砸地震波与重角冲撞时免除失衡，并向攻击部位回敬固定架势反震。',
      tacticalFlags: Object.freeze({
        negatesTremorStaggerOnBlock: true,
        blockCounterPartPoiseDamage: 16,
      }),
      oncePerTurn: true,
      selfTriggerAllowed: false,
      maxTriggerDepth: 2,
      statModifiers: Object.freeze({
        acBonus: 1,
        poiseBreakTotal: 10,
      }),
    }),
    fourPieceBonus: Object.freeze({
      tierPieces: 4,
      mechanicId: 'mech_hunt_4pc_prism_slag_bulwark',
      nameZh: '棱晶熔铠壁垒',
      summaryZh: '卸除地面熔渣余烬灼烧与深窟磁力迟滞，格挡能量吐息时开启折光偏转护幕。',
      tacticalFlags: Object.freeze({
        negatesGroundEmberBurn: true,
        negatesMagneticPullSlow: true,
        breathRefractionMitigationPct: 20,
      }),
      oncePerTurn: true,
      selfTriggerAllowed: false,
      maxTriggerDepth: 2,
      statModifiers: Object.freeze({
        acBonus: 1,
        spellDcBonus: 1,
        poiseBreakTotal: 8,
        sustainedDpsUpliftPct: 4,
      }),
    }),
  }),

  set_tidal_mistfen_reaver: Object.freeze({
    setId: 'set_tidal_mistfen_reaver',
    nameZh: '潮汐雾泽猎装',
    nameEn: 'Tidal-Mistfen Reaver Panoply',
    biomes: Object.freeze(['coastal_reef_bay', 'swamp_mistwood']),
    twoPieceBonus: Object.freeze({
      tierPieces: 2,
      mechanicId: 'mech_hunt_2pc_tidal_miasma_steady_wade',
      nameZh: '涉滩辟瘴稳足',
      summaryZh: '浅滩、盐沼与黑泥地形涉行不减速，抵消高压水柱推退并过滤沼泽初阶瘴雾。',
      tacticalFlags: Object.freeze({
        negatesShallowWaterPenalty: true,
        negatesHydrojetKnockback: true,
        filtersInitialMiasma: true,
      }),
      oncePerTurn: false,
      selfTriggerAllowed: false,
      maxTriggerDepth: 1,
      statModifiers: Object.freeze({
        acBonus: 1,
      }),
    }),
    fourPieceBonus: Object.freeze({
      tierPieces: 4,
      mechanicId: 'mech_hunt_4pc_severed_part_opportunist',
      nameZh: '断肢破绽追击',
      summaryZh: '对已处于断尾、破角或碎甲态的巨兽发动部位追击时提升破势效率，每回合限一次。',
      tacticalFlags: Object.freeze({
        brokenPartFollowupPoiseMultiplier: 1.2,
        wetSurfaceConductiveGuard: true,
      }),
      oncePerTurn: true,
      selfTriggerAllowed: false,
      maxTriggerDepth: 2,
      statModifiers: Object.freeze({
        attackBonus: 1,
        damageBonus: 1,
        poiseBreakTotal: 12,
        sustainedDpsUpliftPct: 6,
      }),
    }),
  }),
});

export const BIOME_TO_ECOLOGICAL_SET_ID = Object.freeze({
  steppe_canyon: 'set_gale_ridge_strider',
  dune_redrock: 'set_gale_ridge_strider',
  alpine_snowline: 'set_frost_canopy_stalker',
  temperate_woodland: 'set_frost_canopy_stalker',
  volcanic_scorch: 'set_molten_bastion_breaker',
  underworld_deep_cavern: 'set_molten_bastion_breaker',
  coastal_reef_bay: 'set_tidal_mistfen_reaver',
  swamp_mistwood: 'set_tidal_mistfen_reaver',
});

const C11_BEAST_BY_ID = new Map(C11_MID_TIER_BEAST_CATALOG.map((b) => [b.id, b]));
const C8_BEAST_BY_SLUG = new Map(
  C8_SUBSPECIES_BEAST_CATALOG.map((b) => [b.endgameSpeciesSlug, b])
);

/**
 * 32 C11 Mid-Tier Forged Arsenal Specs (`pack_c11_mh_mid_tier_forged_arsenal`).
 */
const RAW_C11_FORGED_ARSENAL = [
  ['c11_mhg_woodsplitter_tusk_greatsword', '裂木獠牙重剑', 'Woodsplitter Tusk Greatsword', 'weapon_tool', 'greatsword', 'main_hand', 'concord_emerald_bough', 2, ['ironmane_woodsplitter_boar']],
  ['c11_mhg_crestlizard_venom_katana', '飞冠毒棘长刀', 'Crestlizard Venomthorn Longblade', 'weapon_tool', 'katana', 'main_hand', 'neutral_mistfen_apothecary_coven', 2, ['venomthorn_crest_lizard', 'venomsac_bellow_toad']],
  ['c11_mhg_mossbear_paw_greatmaul', '重锤熊掌大槌', 'Mossbear Cragpaw Greatmaul', 'weapon_tool', 'heavy_maul', 'main_hand', 'concord_emerald_bough', 2, ['mossback_maul_bear']],
  ['c11_mhg_sicklewind_twintail_blades', '镰风双尾双刃', 'Sicklewind Twintail Dual Blades', 'weapon_tool', 'twin_daggers', 'main_hand', 'neutral_steppe_nomad_khanate', 2, ['twintail_sicklewind_weasel']],
  ['c11_mhg_icefang_wolfspine_sword', '冰牙狼脊猎剑', 'Icefang Wolfspine Hunting Greatsword', 'weapon_tool', 'greatsword', 'main_hand', 'marches_ironthorn', 3, ['icefang_tundra_wolf']],
  ['c11_mhg_frostshell_armadillo_shieldmaul', '霜甲犰壳盾锤', 'Frostshell Armadillo Bastion Targe', 'weapon_tool', 'charge_shield', 'off_hand', 'marches_ironthorn', 2, ['frostshell_boulder_armadillo', 'lodestone_cragplate_beast']],
  ['c11_mhg_hooktalon_vulture_longbow', '钩爪鹫羽长弓', 'Hooktalon Vulture Plume Longbow', 'weapon_tool', 'hunting_bow', 'ranged_sidearm', 'marches_ironthorn', 2, ['snowpeak_hooktalon_vulture']],
  ['c11_mhg_sawclaw_reefcrab_switchaxe', '锯螯巨钳斩斧', 'Sawclaw Reefcrab Pincer Battleaxe', 'weapon_tool', 'battleaxe', 'main_hand', 'kingdom_greyharbor_south', 2, ['sawclaw_reef_crab']],
  ['c11_mhg_voltfin_sharktooth_lance', '电鳍鲨齿骑枪', 'Voltfin Sharktooth Heavy Lance', 'weapon_tool', 'heavy_lance', 'main_hand', 'kingdom_greyharbor_south', 3, ['voltfin_tiger_shark']],
  ['c11_mhg_coralspine_turtle_towershield', '珊瑚龟甲塔盾', 'Coralspine Carapace Greatshield', 'weapon_tool', 'charge_shield', 'off_hand', 'kingdom_greyharbor_south', 2, ['coralspine_turtle']],
  ['c11_mhg_sickletail_scorpion_saber', '镰尾蝎钩曲刀', 'Sickletail Scorpion Hooked Saber', 'weapon_tool', 'katana', 'main_hand', 'neutral_steppe_nomad_khanate', 2, ['sanddive_sickletail_scorpion']],
  ['c11_mhg_ramhorn_redrock_breakermaul', '撞角红岩破槌', 'Ramhorn Redrock Breaker Maul', 'weapon_tool', 'heavy_maul', 'main_hand', 'commonwealth_copperanvil', 3, ['redrock_ramhorn_drake']],
  ['c11_mhg_goldscale_python_spinesword', '金鳞蟒脊剑', 'Goldscale Python Spine Greatsword', 'weapon_tool', 'greatsword', 'main_hand', 'kingdom_morningstar', 3, ['goldscale_rattle_python']],
  ['c11_mhg_moltenshell_heavy_arbalest', '熔壳重炮弩', 'Moltenshell Basalt Heavy Arbalest', 'weapon_tool', 'heavy_arbalest', 'ranged_sidearm', 'commonwealth_copperanvil', 3, ['moltenshell_lavaroller']],
  ['c11_mhg_flamethroat_salamander_lance', '炎喉火纹枪', 'Flamethroat Salamander Vent-Lance', 'weapon_tool', 'heavy_lance', 'main_hand', 'commonwealth_copperanvil', 2, ['ashflame_spitter_salamander']],
  ['c11_mhg_obsidian_houndfang_stilettos', '黑曜犬牙双刺', 'Obsidian Houndfang Twin Stilettos', 'weapon_tool', 'twin_daggers', 'main_hand', 'neutral_clockwork_relic_expedition', 2, ['obsidian_bonecrusher_hound', 'blind_hookclaw_olm']],
  ['c11_mhg_mimic_mantis_scythe_blades', '拟态螳镰双刀', 'Mistwood Mantis Scythe Dual Blades', 'weapon_tool', 'twin_daggers', 'main_hand', 'neutral_mistfen_apothecary_coven', 3, ['mistwood_mimic_mantis']],
  ['c11_mhg_burrower_amethyst_staff', '掘地紫晶法杖', 'Burrower Carapace Amethyst Staff', 'weapon_tool', 'crystal_staff', 'main_hand', 'neutral_astral_monastic_order', 3, ['crystalback_burrower_beetle']],
  ['c11_mhg_thunderhoof_capacitor_halberd', '奔雷蓄电战戟', 'Thunderhoof Capacitor War-Halberd', 'weapon_tool', 'battleaxe', 'main_hand', 'neutral_steppe_nomad_khanate', 3, ['thunderhoof_stormcharger']],
  ['c11_mhg_windblade_wyvern_greatbow', '风刃角龙大弓', 'Windblade Horned Wyvern Greatbow', 'weapon_tool', 'hunting_bow', 'ranged_sidearm', 'kingdom_morningstar', 3, ['windblade_horned_wyvern']],

  ['c11_mhg_woodsplitter_ironmane_mantle', '裂木铁鬃披肩', 'Woodsplitter Ironmane Shoulder Mantle', 'garment', 'pelage_shoulder_mantle', 'cloak_backpiece', 'concord_emerald_bough', 2, ['ironmane_woodsplitter_boar']],
  ['c11_mhg_tundra_whitewolf_furcloak', '雪原白狼毛氅', 'Tundra Whitewolf Pelage Greatcloak', 'garment', 'wolf_fur_greatcloak', 'cloak_backpiece', 'marches_ironthorn', 3, ['icefang_tundra_wolf']],
  ['c11_mhg_whitefur_apehide_hunting_coat', '白毛猿皮猎衣', 'Frostcrest Apehide Hunter Coat', 'garment', 'fur_hunter_coat', 'upper_outfit', 'marches_ironthorn', 2, ['frostcrest_whitefur_ape']],
  ['c11_mhg_tigershark_volt_kiltskirt', '虎纹鲨皮战裙', 'Voltfin Tigershark Battle-Kilt', 'garment', 'sharkskin_battle_kilt', 'lower_outfit', 'kingdom_greyharbor_south', 2, ['voltfin_tiger_shark']],
  ['c11_mhg_saltcrust_seahunter_waistguard', '盐壳海猎护腰', 'Saltcrust Spoutbeast Hunter Tassets', 'garment', 'carapace_waist_tassets', 'waist_ornament', 'kingdom_greyharbor_south', 2, ['saltcrust_spout_beast']],
  ['c11_mhg_sandray_wingmembrane_cape', '沙鳐翼膜风氅', 'Sandray Wing-Membrane Windcloak', 'garment', 'wing_membrane_windcloak', 'cloak_backpiece', 'neutral_steppe_nomad_khanate', 2, ['hotwind_wing_sandray']],
  ['c11_mhg_sulfurox_bighorn_warcrown', '双角牛骨战冠', 'Sulfur-Ox Bighorn Hunter Warcrown', 'garment', 'bighorn_hunter_helm', 'headwear_hat', 'commonwealth_copperanvil', 2, ['sulfursmoke_bighorn_ox']],
  ['c11_mhg_mudgator_carapace_greatcloak', '鳄龟泥铠重披', 'Mudgator Carapace Armored Mantle', 'garment', 'carapace_armored_mantle', 'cloak_backpiece', 'neutral_mistfen_apothecary_coven', 2, ['mudarmor_gator_tortoise', 'lodestone_cragplate_beast']],
  ['c11_mhg_bonespike_salamander_jerkin', '骨刺鲵皮猎裳', 'Bonespike Salamander Hunter Jerkin', 'garment', 'bonespike_hunter_jerkin', 'upper_outfit', 'neutral_mistfen_apothecary_coven', 3, ['miasma_bonespike_salamander']],
  ['c11_mhg_glowsilk_spiderweb_mantilla', '毒丝蛛网纱帔', 'Glowsilk Spiderweb Gossamer Mantilla', 'garment', 'glowsilk_gossamer_mantilla', 'cloak_backpiece', 'neutral_astral_monastic_order', 3, ['glowsilk_venom_spider']],
  ['c11_mhg_ironfeather_eagle_plumecloak', '铁羽雕翎披风', 'Ironfeather Swoop-Eagle Plume Cloak', 'garment', 'metallic_plume_cloak', 'cloak_backpiece', 'kingdom_morningstar', 3, ['ironfeather_swoop_eagle']],
  ['c11_mhg_crimsonmane_lionking_battlecoat', '赤鬃狮王战袍', 'Crimsonmane Crag-Lion Battlecoat', 'garment', 'lionmane_battlecoat', 'upper_outfit', 'kingdom_morningstar', 3, ['crimsonmane_crag_lion']],
];

/**
 * 16 C8 Subspecies Endgame Gear Specs (`pack_c8_mh_subspecies_and_endgame_gear`).
 */
const RAW_C8_ENDGAME_GEAR = [
  ['c8_end_gear_storm_azurewyvern', 'storm_azurewyvern', '雷翼斩大剑', 'Stormwing Capacitor Greatsword', 'weapon_tool', 'greatsword', 'main_hand'],
  ['c8_end_gear_rediron_moltencrab', 'rediron_moltencrab', '赤铁重壁盾', 'Rediron Molten Bastion-Shield', 'weapon_tool', 'greatshield', 'off_hand'],
  ['c8_end_gear_frostbone_archmammoth', 'frostbone_archmammoth', '霜骸碎地锤', 'Frostbone Earthshaker Hammer', 'weapon_tool', 'warhammer', 'main_hand'],
  ['c8_end_gear_venomfog_plumeserpent', 'venomfog_plumeserpent', '毒羽双曲刃', 'Venomplume Twin Scimitars', 'weapon_tool', 'twin_blades', 'main_hand'],
  ['c8_end_gear_prismhorn_monocular', 'prismhorn_monocular', '晶角导魔杖', 'Prismhorn Arcane Conduit-Staff', 'weapon_tool', 'arcane_staff', 'main_hand'],
  ['c8_end_gear_embermane_flamelion', 'embermane_flamelion', '烬鬃重胸铠', 'Embermane Flameplate Cuirass', 'garment', 'heavy_cuirass', 'upper_outfit'],
  ['c8_end_gear_silvercrest_galehawk', 'silvercrest_galehawk', '裂风复合弓', 'Silvercrest Gale-Rift Bow', 'weapon_tool', 'composite_bow', 'ranged_sidearm'],
  ['c8_end_gear_abyssjaw_lanternwhale', 'abyssjaw_lanternwhale', '渊光长披风', 'Abyssglow Whisker Long-Cape', 'garment', 'long_cape', 'cloak_backpiece'],
  ['c8_end_gear_jadeplate_pangolord', 'jadeplate_pangolord', '翠鳞突刺枪', 'Jadeplate Overlapping Pike-Lance', 'weapon_tool', 'lance', 'main_hand'],
  ['c8_end_gear_thunderhoof_violetstag', 'thunderhoof_violetstag', '紫角斩太刀', 'Violet-Antler Thunder Tachi', 'weapon_tool', 'katana', 'main_hand'],
  ['c8_end_gear_obsidian_magmaape', 'obsidian_magmaape', '黑曜重战衣', 'Obsidian Magmaplate Battle-Coat', 'garment', 'battle_coat', 'upper_outfit'],
  ['c8_end_gear_quicksand_goldmantis', 'quicksand_goldmantis', '金镰双战刃', 'Quicksand Gold-Scythe Twinblades', 'weapon_tool', 'twin_blades', 'main_hand'],
  ['c8_end_gear_rimefeather_nightstrigid', 'rimefeather_nightstrigid', '霜羽潜行氅', 'Rimefeather Silent Stalker-Cloak', 'garment', 'stealth_cloak', 'cloak_backpiece'],
  ['c8_end_gear_starfall_prismdrake', 'starfall_prismdrake', '星晶重战盔', 'Starfall Prismcore Heavy-Helm', 'garment', 'heavy_warhelm', 'headwear_hat'],
  ['c8_end_gear_blackmire_polyboa', 'blackmire_polyboa', '沼蟒重弩炮', 'Blackmire Regenerating Heavy-Arbalest', 'weapon_tool', 'heavy_arbalest', 'ranged_sidearm'],
  ['c8_end_gear_galewing_dunefish', 'galewing_dunefish', '飓翼轻护腿', 'Galewing Levitation Light-Greaves', 'garment', 'light_greaves', 'lower_outfit'],
];

function clampNonNegative(val, maxVal) {
  const n = Number(val);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(n, maxVal);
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

function buildPiecePowerBudget(rewardCategory, equipSlot, rarityTier, gearArchetype) {
  const isShield = equipSlot === 'off_hand';
  const isStaff = gearArchetype === 'crystal_staff' || gearArchetype === 'arcane_staff';

  if (rewardCategory === 'weapon' && !isShield) {
    const plus = rarityTier >= 4 ? 3 : rarityTier === 3 ? 2 : 1;
    return Object.freeze({
      enhancementPlus: Math.min(V19_ANTI_INFLATION_CAPS.maxEnhancementPlus, plus),
      attackBonus: Math.min(V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus, plus),
      damageBonus: Math.min(V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus, plus + 1),
      ...(isStaff
        ? { spellDcBonus: Math.min(V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus, rarityTier >= 4 ? 2 : 1) }
        : {}),
      critChanceBonusPct: rarityTier >= 4 ? 5 : rarityTier === 3 ? 3 : 2,
      poiseBreakTotal: rarityTier >= 4 ? 26 : rarityTier === 3 ? 20 : 14,
      sustainedDpsUpliftPct: rarityTier >= 4 ? 8 : rarityTier === 3 ? 6 : 4,
      coreMechanicAffixCount: 1,
      supportAffixCount: rarityTier >= 3 ? 1 : 0,
    });
  }

  return Object.freeze({
    enhancementPlus: Math.min(
      V19_ANTI_INFLATION_CAPS.maxEnhancementPlus,
      rarityTier >= 4 ? 2 : 1
    ),
    acBonus: Math.min(
      V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus,
      isShield ? (rarityTier >= 4 ? 2 : 1) : 1
    ),
    poiseBreakTotal: isShield ? (rarityTier >= 4 ? 14 : 10) : 6,
    sustainedDpsUpliftPct: rarityTier >= 4 ? 2 : 1,
    coreMechanicAffixCount: 1,
    supportAffixCount: 0,
  });
}

function materializeC11Recipe(tuple) {
  const [
    gearAssetId,
    nameZh,
    nameEn,
    packCategory,
    gearArchetype,
    equipSlot,
    polityId,
    rarityTier,
    materialMonsterSlugs,
  ] = tuple;

  const sourceMonsterIds = materialMonsterSlugs.map((slug) => {
    const beastId = C11_MONSTER_SLUG_TO_BEAST_ID[slug];
    if (!beastId) {
      throw new Error(`Unmapped C11 monster slug "${slug}" in recipe "${gearAssetId}"`);
    }
    return beastId;
  });

  const primaryBeast = C11_BEAST_BY_ID.get(sourceMonsterIds[0]);
  const ecologicalSetId =
    gearAssetId === 'c11_mhg_crestlizard_venom_katana'
      ? 'set_tidal_mistfen_reaver'
      : BIOME_TO_ECOLOGICAL_SET_ID[primaryBeast.biome];

  const materialCounts = new Map();
  for (let i = 0; i < sourceMonsterIds.length; i += 1) {
    const beast = C11_BEAST_BY_ID.get(sourceMonsterIds[i]);
    const partId = beast.carvedPartAssetId;
    const needed = i === 0 ? (rarityTier >= 3 ? 2 : 1) : 1;
    materialCounts.set(partId, (materialCounts.get(partId) || 0) + needed);
  }

  const requiredMaterials = Array.from(materialCounts.entries()).map(([partAssetId, count]) =>
    Object.freeze({ partAssetId, count })
  );

  const isShield = equipSlot === 'off_hand';
  const rewardCategory = packCategory === 'weapon_tool' && !isShield ? 'weapon' : 'armor_relic';
  const powerBudget = buildPiecePowerBudget(rewardCategory, equipSlot, rarityTier, gearArchetype);

  return Object.freeze({
    recipeId: gearAssetId,
    gearAssetId,
    rewardId: gearAssetId,
    packId: C11_ARSENAL_PACK_ID,
    nameZh,
    nameEn,
    packCategory,
    rewardCategory,
    gearArchetype,
    equipSlot,
    polityId,
    biome: primaryBeast.biome,
    rarityTier,
    ecologicalSetId,
    sourceMonsterIds: Object.freeze(sourceMonsterIds),
    primaryMonsterNameZh: primaryBeast.nameZh,
    requiredMaterials: Object.freeze(requiredMaterials),
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    powerBudget,
  });
}

function materializeC8Recipe(tuple) {
  const [
    gearAssetId,
    endgameSpeciesSlug,
    nameZh,
    nameEn,
    packCategory,
    gearArchetype,
    equipSlot,
  ] = tuple;

  const subBeast = C8_BEAST_BY_SLUG.get(endgameSpeciesSlug);
  if (!subBeast) {
    throw new Error(`Unmapped C8 subspecies slug "${endgameSpeciesSlug}" in recipe "${gearAssetId}"`);
  }

  const ecologicalSetId = BIOME_TO_ECOLOGICAL_SET_ID[subBeast.biome];
  const midTierSupportPartId = BIOME_DEFAULT_CARVED_PART_ID[subBeast.biome];
  const requiredMaterials = Object.freeze([
    Object.freeze({
      partAssetId: subBeast.carvedPartAssetId,
      count: subBeast.rarityTier >= 4 ? 2 : 1,
    }),
    Object.freeze({
      partAssetId: midTierSupportPartId,
      count: 1,
    }),
  ]);

  const isShield = equipSlot === 'off_hand';
  const rewardCategory = packCategory === 'weapon_tool' && !isShield ? 'weapon' : 'armor_relic';
  const powerBudget = buildPiecePowerBudget(
    rewardCategory,
    equipSlot,
    subBeast.rarityTier,
    gearArchetype
  );

  return Object.freeze({
    recipeId: gearAssetId,
    gearAssetId,
    rewardId: gearAssetId,
    packId: C8_SUBSPECIES_PACK_ID,
    nameZh,
    nameEn,
    packCategory,
    rewardCategory,
    gearArchetype,
    equipSlot,
    polityId: subBeast.polityId,
    biome: subBeast.biome,
    rarityTier: subBeast.rarityTier,
    ecologicalSetId,
    sourceMonsterIds: Object.freeze([subBeast.id]),
    primaryMonsterNameZh: subBeast.nameZh,
    requiredMaterials,
    tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
    powerBudget,
  });
}

export const C11_FORGING_RECIPES = Object.freeze(
  RAW_C11_FORGED_ARSENAL.map(materializeC11Recipe)
);

export const C8_ENDGAME_FORGING_RECIPES = Object.freeze(
  RAW_C8_ENDGAME_GEAR.map(materializeC8Recipe)
);

export const ALL_MONSTER_FORGING_RECIPES = Object.freeze([
  ...C11_FORGING_RECIPES,
  ...C8_ENDGAME_FORGING_RECIPES,
]);

const RECIPES_BY_ID = new Map(ALL_MONSTER_FORGING_RECIPES.map((r) => [r.recipeId, r]));

/**
 * Converts a monster-forging recipe into a `RewardCatalog`-validated `RewardDefinition`.
 */
export function buildForgedGearRewardDefinition(recipe) {
  const setMeta = ECOLOGICAL_HUNTING_SETS[recipe.ecologicalSetId];
  const def = {
    rewardId: recipe.rewardId,
    definitionVersion: 1,
    category: recipe.rewardCategory,
    subtype: recipe.gearArchetype,
    line: 'adventure',
    rarityTier: recipe.rarityTier,
    defaultItemQuality: recipe.rarityTier >= 3 ? 'exquisite' : 'masterwork',
    provenanceClass: recipe.rarityTier >= 4 ? 'named_encounter' : 'regional_craft',
    familyId: `fam_hunt_${recipe.ecologicalSetId}_${recipe.equipSlot}`,
    gameplayEffectId: setMeta.twoPieceBonus.mechanicId,
    uniqueScope: 'none',
    binding: 'tradable',
    provenanceEligible: true,
    assetRefs: [recipe.gearAssetId, ...recipe.requiredMaterials.map((m) => m.partAssetId)],
    balanceProfileId: `bal_hunt_t${recipe.rarityTier}_${recipe.rewardCategory}`,
    nameKey: `hunting.forge.${recipe.gearAssetId}.name`,
    nameZh: recipe.nameZh,
    nameEn: recipe.nameEn,
    descriptionKey: `hunting.forge.${recipe.gearAssetId}.desc`,
    descriptionZh: `以${recipe.primaryMonsterNameZh}部位素材炉火精锻的猎人武具，归属${setMeta.nameZh}。`,
    descriptionEn: `Monster-part hunter gear forged from ${recipe.nameEn} materials (${setMeta.nameEn}).`,
    powerBudget: { ...recipe.powerBudget },
  };

  const check = validateRewardDefinition(def);
  if (!check.valid) {
    throw new Error(
      `Forged gear RewardDefinition "${recipe.rewardId}" failed validation: ${check.errors.map((e) => `${e.path}[${e.code}]: ${e.message}`).join('; ')}`
    );
  }
  const eligibility = classifyRewardTradeEligibility(def);
  if (eligibility !== TRADE_ELIGIBILITY.TRADEABLE_FUTURE) {
    throw new Error(
      `Forged gear "${recipe.rewardId}" expected tradeable_future, got "${eligibility}"`
    );
  }
  return Object.freeze(def);
}

export const ALL_FORGED_GEAR_REWARD_DEFINITIONS = Object.freeze(
  ALL_MONSTER_FORGING_RECIPES.map(buildForgedGearRewardDefinition)
);

/**
 * Clamps any combined item + set-bonus stat summary strictly within `V19_ANTI_INFLATION_CAPS`
 * and `REWARD_POWER_BUDGET_CAPS`.
 */
export function clampHuntingStatsToAntiInflationCaps(rawTotals = {}) {
  return Object.freeze({
    enhancementPlus: clampNonNegative(
      rawTotals.enhancementPlus,
      V19_ANTI_INFLATION_CAPS.maxEnhancementPlus
    ),
    singleSourceAttackBonus: clampNonNegative(
      rawTotals.singleSourceAttackBonus,
      V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus
    ),
    singleSourceDamageBonus: clampNonNegative(
      rawTotals.singleSourceDamageBonus,
      V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus
    ),
    combinedAttackBonus: clampNonNegative(
      rawTotals.combinedAttackBonus,
      V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus
    ),
    combinedDamageBonus: clampNonNegative(
      rawTotals.combinedDamageBonus,
      V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus
    ),
    acBonus: clampNonNegative(
      rawTotals.acBonus,
      V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus
    ),
    spellDcBonus: clampNonNegative(
      rawTotals.spellDcBonus,
      V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus
    ),
    critChanceBonusPct: clampNonNegative(
      rawTotals.critChanceBonusPct,
      V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct
    ),
    poiseBreakTotal: clampNonNegative(
      rawTotals.poiseBreakTotal,
      V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal
    ),
    sustainedDpsUpliftPct: clampNonNegative(
      rawTotals.sustainedDpsUpliftPct,
      REWARD_POWER_BUDGET_CAPS.maxSustainedDpsUpliftPct
    ),
    grantsInfiniteActions: false,
  });
}

/**
 * Evaluates a character's equipped monster-forged gear items, activating 2-piece and 4-piece
 * Ecological Tactical Set mechanics across distinct equipment slots and clamping all numeric
 * bonuses strictly within `V19_ANTI_INFLATION_CAPS`.
 */
export function evaluateEquippedHuntingLoadout(equippedItems = []) {
  const occupiedSlots = new Map();
  for (const item of Array.isArray(equippedItems) ? equippedItems : []) {
    if (!item || typeof item !== 'object') continue;
    const defId = item.definitionId || item.rewardId || item.gearAssetId;
    const recipe = RECIPES_BY_ID.get(defId);
    const slot = item.metadata?.equipSlot || recipe?.equipSlot || null;
    if (!slot) continue;
    if (!occupiedSlots.has(slot)) {
      occupiedSlots.set(slot, { item, recipe });
    }
  }

  const piecesBySet = new Map();
  let maxEnhancementPlus = 0;
  let maxSingleAtk = 0;
  let maxSingleDmg = 0;
  let sumAtk = 0;
  let sumDmg = 0;
  let sumAc = 0;
  let sumSpellDc = 0;
  let sumCritPct = 0;
  let sumPoise = 0;
  let sumSustainedPct = 0;

  for (const { item, recipe } of occupiedSlots.values()) {
    const pb = item.metadata?.powerBudget || recipe?.powerBudget || {};
    const enh = clampNonNegative(pb.enhancementPlus, V19_ANTI_INFLATION_CAPS.maxEnhancementPlus);
    const atk = clampNonNegative(pb.attackBonus, V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus);
    const dmg = clampNonNegative(pb.damageBonus, V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus);
    const ac = clampNonNegative(pb.acBonus, V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus);
    const dc = clampNonNegative(pb.spellDcBonus, V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus);
    const crit = clampNonNegative(pb.critChanceBonusPct, V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct);
    const poise = clampNonNegative(pb.poiseBreakTotal, V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal);
    const dps = clampNonNegative(
      pb.sustainedDpsUpliftPct,
      REWARD_POWER_BUDGET_CAPS.maxSustainedDpsUpliftPct
    );

    maxEnhancementPlus = Math.max(maxEnhancementPlus, enh);
    maxSingleAtk = Math.max(maxSingleAtk, atk);
    maxSingleDmg = Math.max(maxSingleDmg, dmg);
    sumAtk += atk;
    sumDmg += dmg;
    sumAc += ac;
    sumSpellDc += dc;
    sumCritPct += crit;
    sumPoise += poise;
    sumSustainedPct += dps;

    const setId = item.metadata?.ecologicalSetId || recipe?.ecologicalSetId;
    if (setId && ECOLOGICAL_HUNTING_SETS[setId]) {
      piecesBySet.set(setId, (piecesBySet.get(setId) || 0) + 1);
    }
  }

  const activeSetBonuses = [];
  const combinedTacticalFlags = {};

  for (const [setId, pieceCount] of piecesBySet.entries()) {
    const setSpec = ECOLOGICAL_HUNTING_SETS[setId];
    if (pieceCount >= 2) {
      const b2 = setSpec.twoPieceBonus;
      activeSetBonuses.push({
        setId,
        setNameZh: setSpec.nameZh,
        pieceCount,
        unlockedTierPieces: 2,
        mechanicId: b2.mechanicId,
        nameZh: b2.nameZh,
        summaryZh: b2.summaryZh,
        oncePerTurn: b2.oncePerTurn,
        selfTriggerAllowed: false,
        maxTriggerDepth: b2.maxTriggerDepth,
        tacticalFlags: { ...b2.tacticalFlags },
      });
      Object.assign(combinedTacticalFlags, b2.tacticalFlags);
      sumAtk += Number(b2.statModifiers.attackBonus || 0);
      sumDmg += Number(b2.statModifiers.damageBonus || 0);
      sumAc += Number(b2.statModifiers.acBonus || 0);
      sumSpellDc += Number(b2.statModifiers.spellDcBonus || 0);
      sumCritPct += Number(b2.statModifiers.critChanceBonusPct || 0);
      sumPoise += Number(b2.statModifiers.poiseBreakTotal || 0);
      sumSustainedPct += Number(b2.statModifiers.sustainedDpsUpliftPct || 0);
    }
    if (pieceCount >= 4) {
      const b4 = setSpec.fourPieceBonus;
      activeSetBonuses.push({
        setId,
        setNameZh: setSpec.nameZh,
        pieceCount,
        unlockedTierPieces: 4,
        mechanicId: b4.mechanicId,
        nameZh: b4.nameZh,
        summaryZh: b4.summaryZh,
        oncePerTurn: b4.oncePerTurn,
        selfTriggerAllowed: false,
        maxTriggerDepth: b4.maxTriggerDepth,
        tacticalFlags: { ...b4.tacticalFlags },
      });
      Object.assign(combinedTacticalFlags, b4.tacticalFlags);
      sumAtk += Number(b4.statModifiers.attackBonus || 0);
      sumDmg += Number(b4.statModifiers.damageBonus || 0);
      sumAc += Number(b4.statModifiers.acBonus || 0);
      sumSpellDc += Number(b4.statModifiers.spellDcBonus || 0);
      sumCritPct += Number(b4.statModifiers.critChanceBonusPct || 0);
      sumPoise += Number(b4.statModifiers.poiseBreakTotal || 0);
      sumSustainedPct += Number(b4.statModifiers.sustainedDpsUpliftPct || 0);
    }
  }

  const boundedStats = clampHuntingStatsToAntiInflationCaps({
    enhancementPlus: maxEnhancementPlus,
    singleSourceAttackBonus: maxSingleAtk,
    singleSourceDamageBonus: maxSingleDmg,
    combinedAttackBonus: sumAtk,
    combinedDamageBonus: sumDmg,
    acBonus: sumAc,
    spellDcBonus: sumSpellDc,
    critChanceBonusPct: sumCritPct,
    poiseBreakTotal: sumPoise,
    sustainedDpsUpliftPct: sumSustainedPct,
  });

  return deepFreeze({
    equippedSlotCount: occupiedSlots.size,
    pieceCountsBySet: Object.fromEntries(piecesBySet.entries()),
    activeSetBonuses,
    tacticalFlags: combinedTacticalFlags,
    boundedStats,
    capsEnforced: V19_ANTI_INFLATION_CAPS,
  });
}

export class MonsterPartForgingService {
  /**
   * @param {object} [options]
   * @param {import('./ApexMonsterEcologyService.js').ApexMonsterEcologyService} [options.ecologyService]
   * @param {RewardGrantService} [options.rewardGrantService]
   * @param {string} [options.worldId]
   * @param {string} [options.worldName='晨星四国大陆']
   * @param {string} [options.worldSeed='CINDER-7042-CROWN']
   * @param {number} [options.generatorVersion=3]
   * @param {import('../../content/packs/PackRegistry.js').PackRegistry} [options.packRegistry]
   * @param {import('../../content/packs/PackLoader.js').PackLoader} [options.packLoader]
   */
  constructor(options = {}) {
    this._ecologyService = options.ecologyService || null;
    this.worldSeed =
      options.worldSeed ||
      this._ecologyService?.worldSeed ||
      'CINDER-7042-CROWN';
    this.worldName =
      options.worldName ||
      this._ecologyService?.worldName ||
      '晨星四国大陆';
    this.worldId = isValidIdentityId(options.worldId, 'world')
      ? options.worldId
      : isValidIdentityId(this._ecologyService?.worldId, 'world')
        ? this._ecologyService.worldId
        : createIdentityId('world', {
            deterministicSeed: `monster_forge_world:${this.worldSeed}`,
          });
    this.generatorVersion =
      Number.isInteger(options.generatorVersion) && options.generatorVersion >= 1
        ? options.generatorVersion
        : 3;

    this._packRegistry = options.packRegistry || null;
    this._packLoader = options.packLoader || null;

    this.rewardCatalog = createDefaultRewardCatalog(ALL_FORGED_GEAR_REWARD_DEFINITIONS);
    this.rewardGrantService =
      options.rewardGrantService ||
      new RewardGrantService({
        rewardCatalog: this.rewardCatalog,
        defaultWorldId: this.worldId,
        defaultWorldName: this.worldName,
        defaultWorldSeed: this.worldSeed,
        generatorVersion: this.generatorVersion,
      });

    this._forgeSeq = 0;
    /** @type {Map<string, object>} transactionId -> cached completed forging outcome */
    this._completedForgesByTx = new Map();
  }

  listAllRecipes() {
    return ALL_MONSTER_FORGING_RECIPES;
  }

  listMidTierRecipes() {
    return C11_FORGING_RECIPES;
  }

  listEndgameRecipes() {
    return C8_ENDGAME_FORGING_RECIPES;
  }

  getRecipe(recipeOrGearId) {
    if (typeof recipeOrGearId !== 'string') return null;
    return RECIPES_BY_ID.get(recipeOrGearId.trim()) || null;
  }

  getEcologicalSet(setId) {
    return ECOLOGICAL_HUNTING_SETS[setId] || null;
  }

  evaluateLoadout(equippedItems = []) {
    return evaluateEquippedHuntingLoadout(equippedItems);
  }

  /**
   * Lazy-loads all 3 hunting packs (`pack_c11_mh_ecosystem_mid_tier_beasts`,
   * `pack_c11_mh_mid_tier_forged_arsenal`, `pack_c8_mh_subspecies_and_endgame_gear`)
   * via `PackLoader` and verifies 100% of recipe gearAssetIds, sourceMonsterIds, and
   * requiredMaterials partAssetIds exist in the Track C packs.
   */
  async verifyAllRecipePackAssets(externalPackLoader = null) {
    const ownsLoader = !externalPackLoader && !this._packLoader;
    const registry = this._packRegistry || createPackRegistry();
    const loader = externalPackLoader || this._packLoader || createRuntimePackLoader({ registry });

    try {
      const [c11Beasts, c11Arsenal, c8Endgame] = await Promise.all([
        loader.loadPack(C11_BEAST_PACK_ID),
        loader.loadPack(C11_ARSENAL_PACK_ID),
        loader.loadPack(C8_SUBSPECIES_PACK_ID),
      ]);

      const beastAndPartIds = new Set([
        ...c11Beasts.entries.map((e) => e.id),
        ...c8Endgame.entries.map((e) => e.id),
      ]);
      const gearIds = new Set([
        ...c11Arsenal.entries.map((e) => e.id),
        ...c8Endgame.entries
          .filter((e) => e.category === 'weapon_tool' || e.category === 'garment')
          .map((e) => e.id),
      ]);

      const missingGearIds = [];
      const missingMonsterIds = [];
      const missingMaterialIds = [];

      for (const recipe of ALL_MONSTER_FORGING_RECIPES) {
        if (!gearIds.has(recipe.gearAssetId)) {
          missingGearIds.push(recipe.gearAssetId);
        }
        for (const monId of recipe.sourceMonsterIds) {
          if (!beastAndPartIds.has(monId)) {
            missingMonsterIds.push(monId);
          }
        }
        for (const mat of recipe.requiredMaterials) {
          if (!beastAndPartIds.has(mat.partAssetId)) {
            missingMaterialIds.push(mat.partAssetId);
          }
        }
      }

      return Object.freeze({
        ok:
          missingGearIds.length === 0 &&
          missingMonsterIds.length === 0 &&
          missingMaterialIds.length === 0,
        totalRecipeCount: ALL_MONSTER_FORGING_RECIPES.length,
        c11RecipeCount: C11_FORGING_RECIPES.length,
        c8RecipeCount: C8_ENDGAME_FORGING_RECIPES.length,
        missingGearIds: Object.freeze(missingGearIds),
        missingMonsterIds: Object.freeze(missingMonsterIds),
        missingMaterialIds: Object.freeze(missingMaterialIds),
      });
    } finally {
      if (ownsLoader) {
        loader.dispose();
      }
    }
  }

  /**
   * Forges a monster-part weapon or hunter armor piece atomically:
   * 1. Checks required real C11/C8 monster part balances (from `materialPouch` or `ecologyService`).
   * 2. Mints a unique `inst_*` `PortableItem` with `ProvenanceStamp` via `RewardGrantService.grantFromCrafting`
   *    (automatically routing to `ClaimBox` if recipient inventory is full or player is offline).
   * 3. Deducts monster part materials ONLY after delivery or durable ClaimBox enqueue succeeds.
   */
  forgeEquipment(request = {}) {
    const recipeId = request.recipeId || request.gearAssetId || request.rewardDefinitionId;
    const recipe = this.getRecipe(recipeId);
    if (!recipe) {
      return Object.freeze({
        ok: false,
        code: 'UNKNOWN_FORGE_RECIPE',
        message: `Unknown monster forging recipe "${String(recipeId)}"`,
      });
    }

    const recipientPassportId = request.recipientPassportId;
    if (!isValidIdentityId(recipientPassportId, 'passport')) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_PASSPORT_ID',
        message: `Valid pass_* recipientPassportId is required, received "${String(recipientPassportId)}"`,
      });
    }

    const txId =
      typeof request.transactionId === 'string' && request.transactionId.trim().length > 0
        ? request.transactionId.trim()
        : null;
    if (txId && this._completedForgesByTx.has(txId)) {
      const prev = this._completedForgesByTx.get(txId);
      return deepFreeze({
        ...deepCloneJson(prev),
        idempotentReplay: true,
      });
    }

    const worldId = isValidIdentityId(request.worldId, 'world') ? request.worldId : this.worldId;
    const worldName =
      typeof request.worldName === 'string' && request.worldName.trim().length > 0
        ? request.worldName.trim()
        : this.worldName;
    const worldSeed =
      typeof request.worldSeed === 'string' && request.worldSeed.trim().length > 0
        ? request.worldSeed.trim()
        : this.worldSeed;

    const definition = this.rewardCatalog.get(recipe.rewardId);
    const budgetCheck = validateRewardPowerBudget(definition);
    if (!budgetCheck.valid) {
      return Object.freeze({
        ok: false,
        code: 'POWER_BUDGET_VIOLATION',
        message: budgetCheck.errors.map((e) => e.message).join('; '),
      });
    }

    const pouchObject =
      request.materialPouch && typeof request.materialPouch === 'object'
        ? request.materialPouch
        : null;
    const ecologySource = request.ecologyService || this._ecologyService;

    const currentBalances = pouchObject
      ? pouchObject
      : ecologySource
        ? ecologySource.getCarvedMaterialInventory(recipientPassportId)
        : {};

    const missingMaterials = [];
    for (const reqMat of recipe.requiredMaterials) {
      const have = Math.floor(Number(currentBalances[reqMat.partAssetId] || 0));
      if (have < reqMat.count) {
        missingMaterials.push({
          partAssetId: reqMat.partAssetId,
          required: reqMat.count,
          available: Math.max(0, have),
        });
      }
    }

    if (missingMaterials.length > 0) {
      return deepFreeze({
        ok: false,
        code: 'INSUFFICIENT_MONSTER_PARTS',
        message: `Insufficient monster parts to forge "${recipe.nameZh}"`,
        recipeId: recipe.recipeId,
        missingMaterials,
      });
    }

    this._forgeSeq += 1;
    const forgeOrderKey =
      txId ||
      (typeof request.forgeOrderId === 'string' && request.forgeOrderId.trim().length > 0
        ? request.forgeOrderId.trim()
        : `forge_ord_${this._forgeSeq}`);

    const sourceEncounterId = isValidIdentityId(request.sourceEncounterId, 'encounter')
      ? request.sourceEncounterId
      : createEncounterId({
          deterministicSeed: `hunt_origin:${recipe.sourceMonsterIds[0]}:${worldId}`,
        });

    const creatorPassportId = isValidIdentityId(request.artisanPassportId, 'passport')
      ? request.artisanPassportId
      : isValidIdentityId(request.creatorPassportId, 'passport')
        ? request.creatorPassportId
        : recipientPassportId;
    const creatorDisplayName =
      typeof request.artisanDisplayName === 'string' && request.artisanDisplayName.trim().length > 0
        ? request.artisanDisplayName.trim()
        : typeof request.creatorDisplayName === 'string' && request.creatorDisplayName.trim().length > 0
          ? request.creatorDisplayName.trim()
          : '公会猎匠炉师';

    const recipientDisplayName =
      typeof request.recipientDisplayName === 'string' && request.recipientDisplayName.trim().length > 0
        ? request.recipientDisplayName.trim()
        : request.targetPassport?.identity?.name || '远行猎手';

    const targetPassport = request.targetPassport
      ? ensurePassportRewardSlices(request.targetPassport, recipientPassportId)
      : ensurePassportRewardSlices({ passportId: recipientPassportId }, recipientPassportId);

    const grantRes = this.rewardGrantService.grantFromCrafting({
      worldId,
      worldName,
      worldSeed,
      generatorVersion: this.generatorVersion,
      recipientPassportId,
      recipientDisplayName,
      targetPassport,
      creatorPassportId,
      creatorDisplayName,
      rewardDefinitionId: recipe.rewardId,
      opportunityId: sourceEncounterId,
      stageId: forgeOrderKey,
      rewardSlotId: recipe.gearAssetId,
      ...(txId ? { transactionId: txId } : {}),
      sourceQuestNameKey: `hunting.quest.${recipe.sourceMonsterIds[0]}.forge`,
      sourceQuestName: `讨伐${recipe.primaryMonsterNameZh}部位精锻`,
      sourceLocationKey: request.sourceLocationKey || 'provenance.location.hunter_guild_forge',
      sourceLocationName: request.sourceLocationName || '猎人公会巨兽锻炉',
      acquiredGameDay: request.acquiredGameDay ?? 1,
      acquiredWorldTime: request.acquiredWorldTime ?? 0,
      maxPassportInventorySlots: request.maxPassportInventorySlots,
      inventoryService: request.inventoryService,
      recipientActorId: request.recipientActorId,
      recipientOnline: request.recipientOnline,
      mechanicAffixIds: request.mechanicAffixIds,
    });

    if (!grantRes.ok) {
      return grantRes;
    }

    // Deduct materials strictly once on non-replay commit
    const consumedMaterials = [];
    if (!grantRes.idempotentReplay) {
      if (pouchObject) {
        for (const reqMat of recipe.requiredMaterials) {
          pouchObject[reqMat.partAssetId] =
            Math.floor(Number(pouchObject[reqMat.partAssetId] || 0)) - reqMat.count;
          if (pouchObject[reqMat.partAssetId] <= 0) {
            delete pouchObject[reqMat.partAssetId];
          }
          consumedMaterials.push({ ...reqMat });
        }
      } else if (ecologySource) {
        const deltas = {};
        for (const reqMat of recipe.requiredMaterials) {
          deltas[reqMat.partAssetId] = -reqMat.count;
          consumedMaterials.push({ ...reqMat });
        }
        ecologySource.adjustCarvedMaterialBalance(recipientPassportId, deltas);
      }
    }

    const mintedInstanceId = grantRes.receipt.grantedInstanceId;
    const provenance = grantRes.receipt.provenance;

    const provCheck = validateProvenanceStamp(provenance, 'forgedItem.provenance');
    if (!provCheck.ok) {
      throw new Error(`Forged ProvenanceStamp invalid: ${provCheck.errors[0].message}`);
    }

    const extraMeta = {
      packId: recipe.packId,
      packAssetId: recipe.gearAssetId,
      equipSlot: recipe.equipSlot,
      ecologicalSetId: recipe.ecologicalSetId,
      sourceMonsterIds: [...recipe.sourceMonsterIds],
      tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
      powerBudget: { ...recipe.powerBudget },
    };

    if (grantRes.deliveryTarget === 'inventory') {
      const invIdx = targetPassport.possessions.inventory.findIndex(
        (it) => it && it.instanceId === mintedInstanceId
      );
      if (invIdx >= 0) {
        const cur = targetPassport.possessions.inventory[invIdx];
        targetPassport.possessions.inventory[invIdx] = {
          ...cur,
          tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
          metadata: {
            ...(cur.metadata || {}),
            ...extraMeta,
          },
        };
      }
    }

    if (recipe.packCategory === 'garment') {
      if (!targetPassport.possessions.wardrobe.unlockedGarmentIds.includes(recipe.gearAssetId)) {
        targetPassport.possessions.wardrobe.unlockedGarmentIds.push(recipe.gearAssetId);
      }
    }

    const forgedItem = deepFreeze({
      ...(grantRes.portableItem ? deepCloneJson(grantRes.portableItem) : {}),
      instanceId: mintedInstanceId,
      definitionId: recipe.rewardId,
      tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
      provenance,
      metadata: {
        ...(grantRes.portableItem?.metadata ? deepCloneJson(grantRes.portableItem.metadata) : {}),
        ...extraMeta,
      },
    });

    const formattedProvenance = formatProvenanceSummary(provenance, { definition });
    const hygieneCheck = validateTextHygiene(forgedItem, 'forgedItem');
    if (!hygieneCheck.ok) {
      throw new Error(`Forged PortableItem text hygiene violation: ${hygieneCheck.errors[0].message}`);
    }

    const result = {
      ok: true,
      idempotentReplay: Boolean(grantRes.idempotentReplay),
      recipeId: recipe.recipeId,
      gearAssetId: recipe.gearAssetId,
      ecologicalSetId: recipe.ecologicalSetId,
      equipSlot: recipe.equipSlot,
      tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
      deliveryTarget: grantRes.deliveryTarget,
      instanceId: mintedInstanceId,
      forgedItem,
      provenance,
      formattedProvenance,
      consumedMaterials,
      receipt: grantRes.receipt,
      ...(grantRes.claimBoxEntry ? { claimBoxEntry: grantRes.claimBoxEntry } : {}),
    };

    if (txId) {
      this._completedForgesByTx.set(txId, deepCloneJson(result));
    }

    return deepFreeze(result);
  }

  /**
   * Withdraws a ClaimBox-overflowed forged weapon/armor into the character's inventory once
   * space is freed, preserving its unique `inst_*`, `ProvenanceStamp`, set metadata, and
   * `tradeEligibility: 'tradeable_future'`.
   */
  withdrawForgedItemFromClaimBox(params = {}) {
    const claimRes = this.rewardGrantService.claimBoxService.claimEntry(params);
    if (!claimRes.ok) return claimRes;

    const entry = claimRes.entry;
    const recipe = this.getRecipe(entry.rewardDefinitionId);
    if (recipe && params.targetPassport?.possessions?.inventory && entry.itemInstance) {
      const idx = params.targetPassport.possessions.inventory.findIndex(
        (it) => it && it.instanceId === entry.itemInstance.instanceId
      );
      if (idx >= 0) {
        const cur = params.targetPassport.possessions.inventory[idx];
        params.targetPassport.possessions.inventory[idx] = {
          ...cur,
          tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
          metadata: {
            ...(cur.metadata || {}),
            packId: recipe.packId,
            packAssetId: recipe.gearAssetId,
            equipSlot: recipe.equipSlot,
            ecologicalSetId: recipe.ecologicalSetId,
            sourceMonsterIds: [...recipe.sourceMonsterIds],
            tradeEligibility: TRADE_ELIGIBILITY.TRADEABLE_FUTURE,
            powerBudget: { ...recipe.powerBudget },
          },
        };
      }
    }

    return claimRes;
  }
}

export function createMonsterPartForgingService(options = {}) {
  return new MonsterPartForgingService(options);
}
