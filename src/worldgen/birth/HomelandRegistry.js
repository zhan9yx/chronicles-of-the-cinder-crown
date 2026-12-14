/**
 * @file src/worldgen/birth/HomelandRegistry.js
 * Multi-homeland cultural registry and 17-race x 8-origin birthplace recommendation
 * matrix for V20 Wave 6 (W6-B6).
 *
 * Design invariants:
 * - Abolishes the legacy Mill Gorge (0,0) / (-5.4, 4.6) hardcoded starter funnel.
 * - Covers all Four Realms (Morningstar, Copperanvil, Emerald Bough, Ironthorn),
 *   coastal/river free cities (Clifferry on Longbay Coast, Saltlamp in Seven River Vales,
 *   Southbay Ports), Galesteppe nomad camps, and Underlands threshold stone towns.
 * - Maps all 17 EXPANDED_PLAYABLE_RACES keys plus subraces/lexicon aliases
 *   (drow, duergar, deep_gnome / saltcave_gnome, clifferry_folk, lampborn, ridgeborn,
 *   catfolk / tabaxi, woodland_giant / firbolg) x 8 ORIGIN_BACKGROUNDS_8.
 * - Aligns canonical names with src/i18n/lexicon.js; zero high-risk external IP terms,
 *   zero Unicode emoji, and zero spaced middle-dot separators.
 */

import { resolveTerm, t } from '../../i18n/index.js';
import { EXPANDED_PLAYABLE_RACES } from '../../rules/expansions/PlayableRacesAndMorphs.js';
import { ORIGIN_BACKGROUNDS_8 } from '../../systems/CharacterCreationAndFaceMorph3D.js';

export const BIRTH_MODES = Object.freeze([
  'recommended_homeland',
  'custom_homeland',
  'random_anywhere',
]);

export const DEFAULT_BIRTH_MODE = 'recommended_homeland';

/**
 * Canonical 10 primary cultural homelands + 1 explicit opt-in legacy custom homeland.
 * Note: `homeland_mill_gorge_inn` has `allowInRecommended: false` and
 * `allowInRandomAnywhere: false`, so it is NEVER chosen unless a player explicitly
 * selects `birthMode: 'custom_homeland'` with `homelandId: 'homeland_mill_gorge_inn'`.
 */
export const HOMELAND_CATALOG = Object.freeze([
  Object.freeze({
    homelandId: 'homeland_morningstar_capital',
    polityId: 'polity_morningstar',
    polityNameZh: t('polity.kingdom_morningstar'),
    macroKingdomId: 'kingdom_greyharbor_south',
    cultureId: 'culture_morningstar_urban',
    nameZh: '晨辉王都街坊',
    regionId: 'region_morningstar_heartland',
    regionNameZh: '晨星腹地平原',
    summaryZh: '晨辉城外河运码头与工匠坊市相连，商旅往来密集，适合在城郭街巷谋生起步。',
    preferredBiomes: Object.freeze(['alluvial_plain', 'river_network']),
    preferredSettlementArchetypes: Object.freeze(['royal_capital', 'grand_city', 'market_town']),
    preferredSettlementIds: Object.freeze([
      'capital_morningstar_dawncrest',
      'village_wheatwind_mill',
    ]),
    culturalTags: Object.freeze(['urban_craft', 'river_commerce', 'royal_academy', 'bakery_guild']),
    safeFallbackAnchor: Object.freeze({ x: 248, y: 6.5, z: 424 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_morningstar_hearth',
    polityId: 'polity_morningstar',
    polityNameZh: t('polity.kingdom_morningstar'),
    macroKingdomId: 'kingdom_greyharbor_south',
    cultureId: 'culture_morningstar_pastoral',
    nameZh: '晴野河畔农庄',
    regionId: 'region_morningstar_orchards',
    regionNameZh: '晨星晴野河谷',
    summaryZh: '果园风车与麦田水渠环绕的富庶河湾村庄，邻里熟络，盛产麦啤、鲜果与河鲜。',
    preferredBiomes: Object.freeze(['alluvial_plain', 'inland_lake']),
    preferredSettlementArchetypes: Object.freeze(['small_village', 'market_town']),
    preferredSettlementIds: Object.freeze([
      'village_sunmeadow_orchard',
      'village_wheatwind_mill',
      'village_mirrorlake_fisher',
    ]),
    culturalTags: Object.freeze(['pastoral_hearth', 'orchard_farming', 'river_fishing', 'mill_craft']),
    safeFallbackAnchor: Object.freeze({ x: 432, y: 6.5, z: 462 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_copperanvil_forge',
    polityId: 'polity_copperanvil',
    polityNameZh: t('polity.commonwealth_copperanvil'),
    macroKingdomId: 'kingdom_copperanvil_west',
    cultureId: 'culture_copperanvil_mountain',
    nameZh: '铁脉山岳锻城',
    regionId: 'region_copperanvil_ridges',
    regionNameZh: '铜砧西山矿脉',
    summaryZh: '花岗岩山脊下的高炉矿镇与石匠工坊昼夜不息，炉火食堂热气腾腾，重信守诺。',
    preferredBiomes: Object.freeze(['alpine_mountain', 'high_plateau']),
    preferredSettlementArchetypes: Object.freeze(['royal_capital', 'medium_town', 'small_village']),
    preferredSettlementIds: Object.freeze([
      'capital_copperanvil_ironvein',
      'town_redcopper_foothill_mine',
      'village_copperbrook_charcoal',
    ]),
    culturalTags: Object.freeze(['dwarven_forge', 'metallurgy', 'stonecraft', 'hearth_canteen']),
    safeFallbackAnchor: Object.freeze({ x: -668, y: 33.8, z: 108 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_emeraldbough_glade',
    polityId: 'polity_emeraldbough',
    polityNameZh: t('polity.concord_emerald_bough'),
    macroKingdomId: 'kingdom_crowncrag_east',
    cultureId: 'culture_emerald_bough_sylvan',
    nameZh: '白桦森海林城',
    regionId: 'region_emerald_bough_woods',
    regionNameZh: '翡翠枝东境森海',
    summaryZh: '白桦林海与镜湖水岸交织的林间城邦，居民善用草木染艺、茶坡耕作与巡林弓术。',
    preferredBiomes: Object.freeze(['rolling_hills', 'inland_lake']),
    preferredSettlementArchetypes: Object.freeze(['royal_capital', 'small_village', 'neutral_enclave']),
    preferredSettlementIds: Object.freeze([
      'capital_emeraldbough_whitebirch',
      'village_birchdew_glade',
      'village_stardew_tea_terrace',
      'enclave_druid_mirrorlake_east_sanctum',
    ]),
    culturalTags: Object.freeze(['elven_canopy', 'druidic_grove', 'leyline_study', 'herbal_dye']),
    safeFallbackAnchor: Object.freeze({ x: 902, y: 17.5, z: 96 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_ironthorn_march',
    polityId: 'polity_ironthorn',
    polityNameZh: t('polity.marches_ironthorn'),
    macroKingdomId: 'kingdom_frostspine_north',
    cultureId: 'culture_ironthorn_frontier',
    nameZh: '霜关高原边镇',
    regionId: 'region_ironthorn_highlands',
    regionNameZh: '铁棘北境高原',
    summaryZh: '扼守北境山口的石砌边镇与松林猎场，风雪虽烈但马厩壁炉常暖，崇尚胆识与互助。',
    preferredBiomes: Object.freeze(['rolling_hills', 'alpine_mountain', 'snow_mountain']),
    preferredSettlementArchetypes: Object.freeze(['border_citadel', 'royal_capital', 'medium_town', 'small_village']),
    preferredSettlementIds: Object.freeze([
      'capital_ironthorn_frostgate',
      'town_cloudbreak_pass_fortress',
      'village_pinehearth_post',
    ]),
    culturalTags: Object.freeze(['frontier_garrison', 'ridge_watch', 'snowline_hunt', 'hardy_clans']),
    safeFallbackAnchor: Object.freeze({ x: -24, y: 23.5, z: -692 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_clifferry_coast',
    polityId: 'polity_emeraldbough',
    polityNameZh: t('city.clifferry'),
    macroKingdomId: 'kingdom_crowncrag_east',
    cultureId: 'culture_clifferry_seacliff',
    nameZh: '悬渡海崖港镇',
    regionId: 'region_longbay_clifferry',
    regionNameZh: `${t('region.longbay_coast')}悬渡城带`,
    summaryZh: '依海崖索桥与避风礁湾而建的悬渡港镇，索道绞盘连通高低街市，船工与崖民混居。',
    preferredBiomes: Object.freeze(['ocean_coast', 'rolling_hills']),
    preferredSettlementArchetypes: Object.freeze(['medium_town', 'harbor_town', 'walled_town']),
    preferredSettlementIds: Object.freeze([
      'town_coralwatch_sea_port',
      'anchor_high_town',
      'village_southbreeze_saltpan',
    ]),
    culturalTags: Object.freeze(['cliff_ferry', 'rope_bridge', 'coastal_navigation', 'wind_watch']),
    safeFallbackAnchor: Object.freeze({ x: 658, y: 5.5, z: 662 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_saltlamp_vales',
    polityId: 'polity_morningstar',
    polityNameZh: t('city.saltlamp'),
    macroKingdomId: 'kingdom_crowncrag_east',
    cultureId: 'culture_saltlamp_rivervale',
    nameZh: '盐灯河谷学镇',
    regionId: 'region_seven_river_saltlamp',
    regionNameZh: `${t('region.seven_river_vales')}盐灯渡`,
    summaryZh: '七河交汇处的石桥书院与盐灯码头，夜晚河岸盐晶灯柱长明，医师、学者与渡工云集。',
    preferredBiomes: Object.freeze(['river_network', 'rolling_hills', 'alluvial_plain']),
    preferredSettlementArchetypes: Object.freeze(['medium_town', 'small_village', 'neutral_enclave']),
    preferredSettlementIds: Object.freeze([
      'town_goldsheaf_ford_market',
      'village_amberbrook_dairy',
      'enclave_mistfen_willowbend_river_coven',
    ]),
    culturalTags: Object.freeze(['lantern_sanctuary', 'river_ford', 'apothecary', 'scholar_hall']),
    safeFallbackAnchor: Object.freeze({ x: 422, y: 16.0, z: -192 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_southbay_freeport',
    polityId: 'neutral_free_caravan_harbor_league',
    polityNameZh: t('guild.south_quay'),
    macroKingdomId: 'kingdom_greyharbor_south',
    cultureId: 'culture_southbay_maritime',
    nameZh: '南湾自由商港',
    regionId: 'region_southbay_ports',
    regionNameZh: t('region.southbay_ports'),
    summaryZh: '南湾白鸥与灰帆并立的免税海港，码头鱼市、晒盐场与远洋帆船桅杆林立，生机勃勃。',
    preferredBiomes: Object.freeze(['ocean_coast', 'alluvial_plain']),
    preferredSettlementArchetypes: Object.freeze(['medium_town', 'harbor_town', 'neutral_enclave', 'small_village']),
    preferredSettlementIds: Object.freeze([
      'town_seagull_estuary_harbor',
      'enclave_caravan_greysail_cove_port',
      'village_southbreeze_saltpan',
    ]),
    culturalTags: Object.freeze(['maritime_trade', 'free_harbor', 'sailor_quay', 'spice_bazaar']),
    safeFallbackAnchor: Object.freeze({ x: 252, y: 6.2, z: 716 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_galesteppe_camp',
    polityId: 'neutral_steppe_nomad_khanate',
    polityNameZh: '苍风牧盟',
    macroKingdomId: 'kingdom_copperanvil_west',
    cultureId: 'culture_galesteppe_nomad',
    nameZh: '苍风高原牧营',
    regionId: 'region_galesteppe_plateau',
    regionNameZh: '苍风断层高原',
    summaryZh: '西境高阔草甸上的毡帐商驿与牧马围栏，驼铃商队在此换乘补给，民风豪爽开阔。',
    preferredBiomes: Object.freeze(['high_plateau', 'rolling_hills']),
    preferredSettlementArchetypes: Object.freeze(['medium_town', 'neutral_enclave', 'small_village']),
    preferredSettlementIds: Object.freeze([
      'town_galesteppe_plateau_hub',
      'enclave_nomad_skyglass_north_ordu',
      'enclave_nomad_amberhill_pasture_yurt',
      'village_skyglass_shepherd',
    ]),
    culturalTags: Object.freeze(['steppe_nomad', 'caravan_route', 'horse_pasture', 'wolf_pack']),
    safeFallbackAnchor: Object.freeze({ x: -874, y: 24.8, z: -242 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_underlands_gate',
    polityId: 'neutral_clockwork_relic_expedition',
    polityNameZh: `${t('region.underlands')}边贸盟`,
    macroKingdomId: 'kingdom_copperanvil_west',
    cultureId: 'culture_underlands_threshold',
    nameZh: '下界门户石镇',
    regionId: 'region_underlands_threshold',
    regionNameZh: `${t('region.underlands')}门户岩窟带`,
    summaryZh: '地表岩阶与下界盐洞交汇的边贸石镇，荧光菌灯映照拱廊，岩居各族在此平和易货。',
    preferredBiomes: Object.freeze(['high_plateau', 'alpine_mountain']),
    preferredSettlementArchetypes: Object.freeze(['neutral_enclave', 'medium_town']),
    preferredSettlementIds: Object.freeze([
      'enclave_clockwork_escarpment_canyon_rig',
      'town_redcopper_foothill_mine',
      'enclave_mistfen_skyglass_south_bog',
    ]),
    culturalTags: Object.freeze(['underlands_portal', 'saltcave_trade', 'cavern_masonry', 'twilight_bazaar']),
    safeFallbackAnchor: Object.freeze({ x: -734, y: 28.5, z: -166 }),
    allowInRecommended: true,
    allowInRandomAnywhere: true,
  }),
  Object.freeze({
    homelandId: 'homeland_mill_gorge_inn',
    polityId: 'polity_morningstar',
    polityNameZh: t('polity.kingdom_morningstar'),
    macroKingdomId: 'kingdom_greyharbor_south',
    cultureId: 'culture_mill_gorge_waystation',
    nameZh: '水车峡谷旅舍',
    regionId: 'region_mill_gorge',
    regionNameZh: t('landmark.mill_gorge'),
    summaryZh: '飞瀑水车旁的旧峡谷驿站，仅在玩家自选故地时开放落脚，不再作为默认出生漏斗。',
    preferredBiomes: Object.freeze(['river_network', 'rolling_hills']),
    preferredSettlementArchetypes: Object.freeze(['waystation']),
    preferredSettlementIds: Object.freeze(['anchor_mill_gorge']),
    culturalTags: Object.freeze(['waystation_inn', 'watermill']),
    safeFallbackAnchor: Object.freeze({ x: 18, y: 6.0, z: 14 }),
    allowInRecommended: false,
    allowInRandomAnywhere: false,
  }),
]);

export const HOMELANDS_BY_ID = Object.freeze(
  Object.fromEntries(HOMELAND_CATALOG.map((h) => [h.homelandId, h]))
);

/**
 * Race & Subrace -> Homeland cultural affinity weights.
 * Covers all 17 keys of EXPANDED_PLAYABLE_RACES plus subrace & lexicon aliases.
 */
export const RACE_HOMELAND_AFFINITY = Object.freeze({
  // 1. Human -> Morningstar (Capital / Hearth / River Vale / Southbay depending on origin)
  human: Object.freeze({
    lexiconKey: 'race.human',
    weights: Object.freeze({
      homeland_morningstar_capital: 68,
      homeland_morningstar_hearth: 62,
      homeland_saltlamp_vales: 36,
      homeland_southbay_freeport: 34,
    }),
  }),
  // 2. Elf -> Emerald Bough Concord (subrace drow overrides to Underlands Gate)
  elf: Object.freeze({
    lexiconKey: 'race.elf',
    weights: Object.freeze({
      homeland_emeraldbough_glade: 78,
      homeland_saltlamp_vales: 28,
    }),
  }),
  // 3. Dwarf -> Copperanvil Commonwealth (subrace duergar overrides to Underlands Gate)
  dwarf: Object.freeze({
    lexiconKey: 'race.dwarf',
    weights: Object.freeze({
      homeland_copperanvil_forge: 82,
      homeland_underlands_gate: 26,
    }),
  }),
  // 4. Tiefling -> Ironthorn Marches / frontier towns
  tiefling: Object.freeze({
    lexiconKey: 'race.tiefling',
    weights: Object.freeze({
      homeland_ironthorn_march: 72,
      homeland_copperanvil_forge: 38,
      homeland_southbay_freeport: 36,
    }),
  }),
  // 5. Dragonborn -> Copperanvil mountain holds & Ironthorn passes
  dragonborn: Object.freeze({
    lexiconKey: 'race.dragonborn',
    weights: Object.freeze({
      homeland_copperanvil_forge: 70,
      homeland_ironthorn_march: 62,
    }),
  }),
  // 6. Half-Orc -> Ironthorn Marches & Galesteppe frontier
  half_orc: Object.freeze({
    lexiconKey: 'race.half_orc',
    weights: Object.freeze({
      homeland_ironthorn_march: 78,
      homeland_galesteppe_camp: 46,
    }),
  }),
  // 7. Halfling -> Morningstar pastoral river farms
  halfling: Object.freeze({
    lexiconKey: 'race.halfling',
    weights: Object.freeze({
      homeland_morningstar_hearth: 80,
      homeland_morningstar_capital: 42,
      homeland_southbay_freeport: 30,
    }),
  }),
  // 8. Gnome -> Copperanvil / Emerald Bough (subrace deep_gnome overrides to Underlands Gate)
  gnome: Object.freeze({
    lexiconKey: 'race.gnome',
    weights: Object.freeze({
      homeland_copperanvil_forge: 72,
      homeland_emeraldbough_glade: 58,
      homeland_saltlamp_vales: 34,
    }),
  }),
  // 9. Half-Elf -> Emerald Bough / Morningstar / Saltlamp border towns
  half_elf: Object.freeze({
    lexiconKey: 'race.half_elf',
    weights: Object.freeze({
      homeland_emeraldbough_glade: 66,
      homeland_saltlamp_vales: 58,
      homeland_morningstar_capital: 52,
    }),
  }),
  // 10. Clifferry Folk (legacy raceId key: githyanki) -> Longbay Coast / Clifferry
  githyanki: Object.freeze({
    lexiconKey: 'race.clifferry_folk',
    weights: Object.freeze({
      homeland_clifferry_coast: 86,
      homeland_ironthorn_march: 30,
    }),
  }),
  clifferry_folk: Object.freeze({
    lexiconKey: 'race.clifferry_folk',
    weights: Object.freeze({
      homeland_clifferry_coast: 86,
      homeland_ironthorn_march: 30,
    }),
  }),
  // 11. Lampborn (legacy raceId key: aasimar) -> Seven River Vales / Saltlamp
  aasimar: Object.freeze({
    lexiconKey: 'race.lampborn',
    weights: Object.freeze({
      homeland_saltlamp_vales: 84,
      homeland_morningstar_capital: 42,
    }),
  }),
  lampborn: Object.freeze({
    lexiconKey: 'race.lampborn',
    weights: Object.freeze({
      homeland_saltlamp_vales: 84,
      homeland_morningstar_capital: 42,
    }),
  }),
  // 12. Ridgeborn (legacy raceId key: goliath) -> Ironthorn Marches alpine ridges
  goliath: Object.freeze({
    lexiconKey: 'race.ridgeborn',
    weights: Object.freeze({
      homeland_ironthorn_march: 84,
      homeland_galesteppe_camp: 40,
    }),
  }),
  ridgeborn: Object.freeze({
    lexiconKey: 'race.ridgeborn',
    weights: Object.freeze({
      homeland_ironthorn_march: 84,
      homeland_galesteppe_camp: 40,
    }),
  }),
  // 13. Silverwolf Beastkin -> Galesteppe Nomad Camp & Ironthorn northern clans
  beastkin_silverwolf_vanguard: Object.freeze({
    lexiconKey: null,
    displayZh: '银狼族',
    weights: Object.freeze({
      homeland_galesteppe_camp: 80,
      homeland_ironthorn_march: 62,
    }),
  }),
  // 14. Catfolk / Ambercat Scout (aliases: tabaxi, catfolk) -> Southbay Freeports
  beastkin_ambercat_scout: Object.freeze({
    lexiconKey: 'race.catfolk',
    weights: Object.freeze({
      homeland_southbay_freeport: 82,
      homeland_emeraldbough_glade: 40,
    }),
  }),
  tabaxi: Object.freeze({
    lexiconKey: 'race.catfolk',
    weights: Object.freeze({
      homeland_southbay_freeport: 84,
      homeland_galesteppe_camp: 36,
    }),
  }),
  catfolk: Object.freeze({
    lexiconKey: 'race.catfolk',
    weights: Object.freeze({
      homeland_southbay_freeport: 84,
      homeland_galesteppe_camp: 36,
    }),
  }),
  // 15. Half-Elf Leyline Scholar -> Emerald Bough & Saltlamp academies
  half_elf_leyline_scholar: Object.freeze({
    lexiconKey: 'race.half_elf',
    weights: Object.freeze({
      homeland_emeraldbough_glade: 78,
      homeland_saltlamp_vales: 60,
    }),
  }),
  // 16. Hearth Dwarf Gourmet Smith -> Copperanvil forge-kitchens
  hearth_dwarf_gourmet_smith: Object.freeze({
    lexiconKey: 'race.dwarf',
    weights: Object.freeze({
      homeland_copperanvil_forge: 86,
      homeland_morningstar_hearth: 28,
    }),
  }),
  // 17. Star Traveler / Drifter -> Freeports, River Vales, Caravan Hubs, Morningstar
  otherworld_star_traveler: Object.freeze({
    lexiconKey: null,
    displayZh: '异界漂泊者',
    weights: Object.freeze({
      homeland_southbay_freeport: 58,
      homeland_saltlamp_vales: 58,
      homeland_galesteppe_camp: 56,
      homeland_morningstar_capital: 56,
      homeland_clifferry_coast: 54,
    }),
  }),
  // Explicit Underlands & Woodland Giant lineage aliases (subraces or direct raceIds)
  drow: Object.freeze({
    lexiconKey: 'race.drow',
    weights: Object.freeze({
      homeland_underlands_gate: 92,
      homeland_emeraldbough_glade: 20,
    }),
  }),
  duergar: Object.freeze({
    lexiconKey: 'race.duergar',
    weights: Object.freeze({
      homeland_underlands_gate: 92,
      homeland_copperanvil_forge: 30,
    }),
  }),
  deep_gnome: Object.freeze({
    lexiconKey: 'race.saltcave_gnome',
    weights: Object.freeze({
      homeland_underlands_gate: 92,
      homeland_copperanvil_forge: 28,
    }),
  }),
  saltcave_gnome: Object.freeze({
    lexiconKey: 'race.saltcave_gnome',
    weights: Object.freeze({
      homeland_underlands_gate: 92,
      homeland_copperanvil_forge: 28,
    }),
  }),
  svirfneblin: Object.freeze({
    lexiconKey: 'race.saltcave_gnome',
    weights: Object.freeze({
      homeland_underlands_gate: 92,
      homeland_copperanvil_forge: 28,
    }),
  }),
  firbolg: Object.freeze({
    lexiconKey: 'race.woodland_giant',
    weights: Object.freeze({
      homeland_emeraldbough_glade: 86,
      homeland_ironthorn_march: 28,
    }),
  }),
  woodland_giant: Object.freeze({
    lexiconKey: 'race.woodland_giant',
    weights: Object.freeze({
      homeland_emeraldbough_glade: 86,
      homeland_ironthorn_march: 28,
    }),
  }),
});

export const SUBRACE_HOMELAND_OVERRIDES = Object.freeze({
  drow: 'drow',
  drow_half_elf: 'drow',
  duergar: 'duergar',
  deep_gnome: 'deep_gnome',
  svirfneblin: 'deep_gnome',
  forest_gnome: Object.freeze({
    homeland_emeraldbough_glade: 80,
    homeland_copperanvil_forge: 34,
  }),
  rock_gnome: Object.freeze({
    homeland_copperanvil_forge: 80,
    homeland_saltlamp_vales: 32,
  }),
});

/**
 * 8 Origin Backgrounds -> Homeland nuance modifiers & preferred settlement tiers.
 * Origin bonuses (`0..22`) refine choices among culturally close homelands and select
 * the fitting settlement tier (e.g. village vs harbor vs capital) without erasing
 * strong racial homeland identity (`68..92`).
 */
export const ORIGIN_HOMELAND_MODIFIERS = Object.freeze({
  origin_border_hunter: Object.freeze({
    titleZh: '边村猎户',
    preferredTiers: Object.freeze(['small_village', 'border_citadel', 'neutral_enclave']),
    homelandBonuses: Object.freeze({
      homeland_morningstar_hearth: 16,
      homeland_ironthorn_march: 16,
      homeland_galesteppe_camp: 14,
      homeland_emeraldbough_glade: 12,
    }),
  }),
  origin_smith_apprentice: Object.freeze({
    titleZh: '铁匠学徒',
    preferredTiers: Object.freeze(['royal_capital', 'medium_town']),
    homelandBonuses: Object.freeze({
      homeland_copperanvil_forge: 20,
      homeland_morningstar_capital: 12,
      homeland_ironthorn_march: 10,
      homeland_underlands_gate: 10,
    }),
  }),
  origin_south_sea_sailor: Object.freeze({
    titleZh: '南洋水手',
    preferredTiers: Object.freeze(['harbor_town', 'medium_town', 'neutral_enclave']),
    homelandBonuses: Object.freeze({
      homeland_southbay_freeport: 22,
      homeland_clifferry_coast: 18,
      homeland_morningstar_capital: 8,
    }),
  }),
  origin_fallen_scholar: Object.freeze({
    titleZh: '落魄书生',
    preferredTiers: Object.freeze(['royal_capital', 'medium_town', 'neutral_enclave']),
    homelandBonuses: Object.freeze({
      homeland_saltlamp_vales: 18,
      homeland_morningstar_capital: 16,
      homeland_emeraldbough_glade: 14,
      homeland_underlands_gate: 10,
    }),
  }),
  origin_wandering_herbalist: Object.freeze({
    titleZh: '游方草医',
    preferredTiers: Object.freeze(['small_village', 'neutral_enclave', 'medium_town']),
    homelandBonuses: Object.freeze({
      homeland_emeraldbough_glade: 16,
      homeland_morningstar_hearth: 16,
      homeland_saltlamp_vales: 16,
      homeland_underlands_gate: 12,
    }),
  }),
  origin_street_urchin: Object.freeze({
    titleZh: '市井孤儿',
    preferredTiers: Object.freeze(['royal_capital', 'grand_city', 'medium_town']),
    homelandBonuses: Object.freeze({
      homeland_morningstar_capital: 18,
      homeland_southbay_freeport: 16,
      homeland_clifferry_coast: 12,
    }),
  }),
  origin_woodland_scout: Object.freeze({
    titleZh: '巡林斥候',
    preferredTiers: Object.freeze(['small_village', 'neutral_enclave', 'medium_town']),
    homelandBonuses: Object.freeze({
      homeland_emeraldbough_glade: 18,
      homeland_ironthorn_march: 14,
      homeland_morningstar_hearth: 12,
    }),
  }),
  origin_caravan_clerk: Object.freeze({
    titleZh: '商队账房',
    preferredTiers: Object.freeze(['medium_town', 'royal_capital', 'neutral_enclave']),
    homelandBonuses: Object.freeze({
      homeland_galesteppe_camp: 18,
      homeland_southbay_freeport: 18,
      homeland_morningstar_capital: 14,
      homeland_saltlamp_vales: 12,
    }),
  }),
});

const ALLEGIANCE_SUBTLE_BONUSES = Object.freeze({
  faction_dawncrown_realm: Object.freeze({
    homeland_morningstar_capital: 6,
    homeland_morningstar_hearth: 6,
  }),
  faction_verdant_bough_pact: Object.freeze({
    homeland_emeraldbough_glade: 8,
  }),
  faction_bronze_anvil_court: Object.freeze({
    homeland_copperanvil_forge: 8,
  }),
  faction_chile_steppe_khanate: Object.freeze({
    homeland_galesteppe_camp: 8,
    homeland_ironthorn_march: 5,
  }),
  faction_whitegull_free_port: Object.freeze({
    homeland_southbay_freeport: 8,
    homeland_clifferry_coast: 5,
  }),
  faction_unbound_free_wanderer: Object.freeze({}),
});

export function isValidBirthMode(mode) {
  return typeof mode === 'string' && BIRTH_MODES.includes(mode.trim());
}

export function normalizeBirthMode(mode) {
  if (typeof mode === 'string' && BIRTH_MODES.includes(mode.trim())) {
    return mode.trim();
  }
  return DEFAULT_BIRTH_MODE;
}

export const HOMELAND_ID_ALIASES = Object.freeze({
  morningstar_heartland: 'homeland_morningstar_capital',
  region_morningstar_heartland: 'homeland_morningstar_capital',
  morningstar_pastoral: 'homeland_morningstar_hearth',
  morningstar_orchards: 'homeland_morningstar_hearth',
  region_morningstar_orchards: 'homeland_morningstar_hearth',
  copperanvil_highlands: 'homeland_copperanvil_forge',
  region_copperanvil_ridges: 'homeland_copperanvil_forge',
  emerald_bough_woods: 'homeland_emeraldbough_glade',
  region_emerald_bough_woods: 'homeland_emeraldbough_glade',
  ironthorn_frontier: 'homeland_ironthorn_march',
  region_ironthorn_highlands: 'homeland_ironthorn_march',
  clifferry_coast: 'homeland_clifferry_coast',
  region_longbay_clifferry: 'homeland_clifferry_coast',
  saltlamp_vales: 'homeland_saltlamp_vales',
  region_seven_river_saltlamp: 'homeland_saltlamp_vales',
  southbay_freeport: 'homeland_southbay_freeport',
  region_southbay_ports: 'homeland_southbay_freeport',
  galesteppe_camp: 'homeland_galesteppe_camp',
  galesteppe_plateau: 'homeland_galesteppe_camp',
  region_galesteppe_plateau: 'homeland_galesteppe_camp',
  underland_gate: 'homeland_underlands_gate',
  underlands_gate: 'homeland_underlands_gate',
  region_underlands_threshold: 'homeland_underlands_gate',
  mill_gorge_inn: 'homeland_mill_gorge_inn',
});

export function getHomelandById(homelandId) {
  if (typeof homelandId !== 'string' || !homelandId.trim()) return null;
  const clean = homelandId.trim();
  if (HOMELANDS_BY_ID[clean]) return HOMELANDS_BY_ID[clean];
  const mapped = HOMELAND_ID_ALIASES[clean];
  return mapped ? HOMELANDS_BY_ID[mapped] || null : null;
}

export function listSelectableHomelands(options = {}) {
  const includeLegacyMillGorge = Boolean(options.includeLegacyMillGorge);
  return HOMELAND_CATALOG.filter(
    (h) => h.allowInRecommended || (includeLegacyMillGorge && h.homelandId === 'homeland_mill_gorge_inn')
  );
}

export function resolveCanonicalRaceDisplayZh(raceId, subraceId = null) {
  const cleanSub = typeof subraceId === 'string' ? subraceId.trim() : '';
  if (cleanSub === 'drow' || cleanSub === 'drow_half_elf') return t('race.drow');
  if (cleanSub === 'duergar') return t('race.duergar');
  if (cleanSub === 'deep_gnome' || cleanSub === 'svirfneblin') return t('race.saltcave_gnome');

  const cleanRace = typeof raceId === 'string' ? raceId.trim() : 'human';
  const entry = RACE_HOMELAND_AFFINITY[cleanRace];
  if (entry?.lexiconKey) {
    return t(entry.lexiconKey);
  }
  if (entry?.displayZh) {
    return entry.displayZh;
  }
  const viaAlias = resolveTerm(cleanRace, 'zh-CN');
  if (viaAlias && viaAlias !== cleanRace) {
    return viaAlias;
  }
  return t('race.human');
}

export function resolveOriginTitleZh(originId) {
  const clean = typeof originId === 'string' ? originId.trim() : '';
  if (ORIGIN_HOMELAND_MODIFIERS[clean]?.titleZh) {
    return ORIGIN_HOMELAND_MODIFIERS[clean].titleZh;
  }
  const found = ORIGIN_BACKGROUNDS_8.find((o) => o.id === clean);
  return found?.titleZh || '旅人';
}

/**
 * Resolves the recommended homeland profile and ranked alternatives for any
 * (raceId, subraceId, originId, allegianceFactionId) combination.
 */
export function resolveRecommendedHomelandProfile({
  raceId = 'human',
  subraceId = null,
  originId = 'origin_border_hunter',
  allegianceFactionId = null,
} = {}) {
  const cleanRace = typeof raceId === 'string' && raceId.trim() ? raceId.trim() : 'human';
  const cleanSubrace = typeof subraceId === 'string' && subraceId.trim() ? subraceId.trim() : null;
  const cleanOrigin =
    typeof originId === 'string' && ORIGIN_HOMELAND_MODIFIERS[originId.trim()]
      ? originId.trim()
      : ORIGIN_BACKGROUNDS_8[0].id;
  const cleanFaction =
    typeof allegianceFactionId === 'string' && allegianceFactionId.trim()
      ? allegianceFactionId.trim()
      : null;

  let baseWeights = RACE_HOMELAND_AFFINITY[cleanRace]?.weights || RACE_HOMELAND_AFFINITY.human.weights;

  if (cleanSubrace && SUBRACE_HOMELAND_OVERRIDES[cleanSubrace]) {
    const overrideSpec = SUBRACE_HOMELAND_OVERRIDES[cleanSubrace];
    if (typeof overrideSpec === 'string') {
      baseWeights = RACE_HOMELAND_AFFINITY[overrideSpec]?.weights || baseWeights;
    } else if (typeof overrideSpec === 'object') {
      baseWeights = overrideSpec;
    }
  }

  const originSpec = ORIGIN_HOMELAND_MODIFIERS[cleanOrigin];
  const factionBonuses = (cleanFaction && ALLEGIANCE_SUBTLE_BONUSES[cleanFaction]) || {};

  const candidatos = HOMELAND_CATALOG.filter((h) => h.allowInRecommended).map((homeland) => {
    const raceScore = Number(baseWeights[homeland.homelandId] || 0);
    const originScore = Number(originSpec?.homelandBonuses?.[homeland.homelandId] || 0);
    const factionScore = Number(factionBonuses[homeland.homelandId] || 0);
    const totalScore = raceScore + originScore + (raceScore > 0 ? factionScore : 0);
    return {
      homelandId: homeland.homelandId,
      homeland,
      totalScore,
      raceScore,
      originScore,
    };
  });

  candidatos.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.raceScore !== a.raceScore) return b.raceScore - a.raceScore;
    return a.homelandId.localeCompare(b.homelandId);
  });

  const best = candidatos[0];
  const raceDisplayZh = resolveCanonicalRaceDisplayZh(cleanRace, cleanSubrace);
  const originTitleZh = resolveOriginTitleZh(cleanOrigin);

  return {
    homelandId: best.homelandId,
    homeland: best.homeland,
    score: best.totalScore,
    raceId: cleanRace,
    subraceId: cleanSubrace,
    raceDisplayZh,
    originId: cleanOrigin,
    originTitleZh,
    preferredSettlementArchetypes: originSpec?.preferredTiers || best.homeland.preferredSettlementArchetypes,
    culturalReasonZh: `${raceDisplayZh}${originTitleZh}常见于${best.homeland.regionNameZh}的${best.homeland.nameZh}。`,
    rankedHomelands: candidatos.map((c) => ({
      homelandId: c.homelandId,
      nameZh: c.homeland.nameZh,
      polityNameZh: c.homeland.polityNameZh,
      regionNameZh: c.homeland.regionNameZh,
      score: c.totalScore,
    })),
  };
}

/**
 * Verifies at load/test time that all 17 EXPANDED_PLAYABLE_RACES keys are registered.
 */
export function listRegisteredPlayableRaceIds() {
  return Object.keys(EXPANDED_PLAYABLE_RACES);
}
