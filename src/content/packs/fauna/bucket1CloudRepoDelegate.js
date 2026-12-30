/**
 * @file src/content/packs/fauna/bucket1CloudRepoDelegate.js
 * Bucket 1 Comparison Catalog (`57` legacy baseline creature IDs paired with
 * `38` Cloud Repo Wave 2-18 builders) and Active Delegation Table.
 *
 * User Verdict Update (2026-12-28):
 * - Active visual delegation (`BUCKET1_ACTIVE_DELEGATIONS`) is restricted to
 *   ONLY `c9_pet_coral_bay_camel -> crt_desert_armored_dune_camel_charger`
 *   (the single `keep_cloud` verdict).
 * - All other 56 legacy creatures remain UN-DELEGATED so their own distinct
 *   rescued legacy models render directly in the catalog, while all 57 pairs
 *   stay registered in `getBucket1ComparisonPairs()` for Compare57.
 *
 * Architectural contract:
 * - Preserves every host pack ID, legacy entry ID, Chinese/English display name,
 *   category, world tags, and two-tier catalog counts (`3,074` baseline + `1,016`
 *   expansion = `4,090` enabled entries) so zero Rust/Godot/quest/hunting/motion
 *   references or locked count assertions break.
 * - Zero `three` imports. Zero eager top-level `build()` calls.
 */

import { buildDesertDuneCamelVisual } from './armored_war_mounts_and_steeds/crt_desert_armored_dune_camel_charger.js';
import { buildMorningstarDestrierVisual } from './armored_war_mounts_and_steeds/crt_morningstar_barded_destrier_warhorse.js';
import { buildSilverwoodsRoyalElkVisual } from './armored_war_mounts_and_steeds/crt_silverwoods_armored_royal_elk_steed.js';
import { buildCopperanvilWarBoarVisual } from './armored_war_mounts_and_steeds/crt_copperanvil_armored_war_boar.js';
import { buildCaravanDromedaryCamelVisual } from './regional_mounts_and_packbeasts/mnt_des_caravan_dromedary_camel.js';
import { buildArmoredSteppeSteedVisual } from './regional_mounts_and_packbeasts/mnt_stp_armored_steppe_steed.js';
import { buildFrosthornPackYakVisual } from './regional_mounts_and_packbeasts/mnt_alp_frosthorn_pack_yak.js';
import { buildSteppePaintedMustangStallionVisual } from './steppe_and_canyon_wild_beasts/crt_steppe_painted_mustang_stallion.js';
import { buildWindscarThunderhornBisonBullVisual } from './steppe_and_canyon_wild_beasts/crt_windscar_thunderhorn_bison_bull.js';
import { buildMeadowSpottedFallowBuckVisual } from './highland_and_woodland_exotic_wildlife/crt_wld_meadow_spotted_fallow_buck.js';
import { buildMeadowSunlitWhitetailDoeVisual } from './wilderness_prey_and_herds/crt_meadow_sunlit_whitetail_doe.js';
import { buildAlpineCraghornIbexBuckVisual } from './wilderness_prey_and_herds/crt_alpine_craghorn_ibex_buck.js';
import { buildEmeraldBristlebackWoodlandSowVisual } from './wilderness_prey_and_herds/crt_emerald_bristleback_woodland_sow.js';
import { buildSilverwoodsCrystalAntlerElderStagVisual } from './deep_forest_and_fey_creatures/crt_silverwoods_crystal_antler_elder_stag.js';
import { buildForestMossbackTimberOwlbearVisual } from './deep_forest_and_fey_creatures/crt_forest_mossback_timber_owlbear.js';
import { buildMeadowBloomDryadSpriteGuardianVisual } from './deep_forest_and_fey_creatures/crt_meadow_bloom_dryad_sprite_guardian.js';
import { buildCrownedElderStagVisual } from './wilderness_megafauna_expansion/cfam_for_crowned_elder_stag.js';
import { buildWildAurochsBullVisual } from './wilderness_megafauna_expansion/cfam_stp_wild_aurochs_bull.js';
import { buildAlpineGlacierAntlerMooseVisual } from './mythic_mounts_and_celestial_steeds/crt_mount_alpine_glacier_antler_moose.js';
import { buildEmeraldAntlerForestWardenVisual } from './primordial_biome_titans_and_beasts/crt_emerald_antler_forest_warden.js';
import { buildAlpineBorealisDireWolfAlphaVisual } from './primordial_biome_titans_and_beasts/crt_alpine_borealis_dire_wolf_alpha.js';
import { buildRivervaleDappledDairyCowVisual } from './pastoral_livestock_and_farm_animals/crt_rivervale_dappled_dairy_cow.js';
import { buildMeadowWoolyBellSheepVisual } from './pastoral_livestock_and_farm_animals/crt_meadow_wooly_bell_sheep.js';
import { buildVillageShepherdHearthHoundVisual } from './pastoral_livestock_and_farm_animals/crt_village_shepherd_hearth_hound.js';
import { buildCopperanvilArmoredBattleRamVisual } from './deepwell_and_frontier_exotic_mounts/mnt_copperanvil_armored_battle_ram.js';
import { buildKarstCrystalbackDireRamVisual } from './exotic_mounts_and_sky_creatures/crt_karst_crystalback_dire_ram.js';
import { buildOrcWarDireboarVisual } from './faction_war_beasts/cfam_orc_war_direboar.js';
import { buildAlpineFrostMammothBullVisual } from './alpine_and_glacier_beasts/crt_alpine_frost_mammoth_bull.js';
import { buildGlacierSabretoothSnowStalkerVisual } from './alpine_and_glacier_beasts/crt_glacier_sabretooth_snow_stalker.js';
import { buildCinderObsidianHellhoundAlphaVisual } from './volcanic_and_obsidian_beasts/crt_cinder_obsidian_hellhound_alpha.js';
import { buildHighlandShepherdCollieVisual } from './village_companions_and_working_beasts/pet_highland_shepherd_collie_hound.js';
import { buildLivingAmberTreantSentinelVisual } from './elemental_and_construct_guardians/constructA.js';
import { buildStormSirenHarpyVisual } from './coastal_and_abyssal_monsters/cfam_mar_storm_siren_harpy.js';
import { buildCopperanvilClockworkForgeGolemVisual } from './ancient_runic_constructs_and_automatons/crt_auto_copperanvil_clockwork_forge_golem.js';
import { buildMyconidSporeColossusVisual } from './underdark_and_abyss_monsters/cfam_udk_myconid_spore_colossus.js';
import { buildTreasureChestMimicVisual } from './dungeon_slimes_and_mimics/cfam_dng_treasure_chest_mimic.js';
import { buildStoneGargoylePercherVisual } from './dungeon_slimes_and_mimics/cfam_dng_stone_gargoyle_percher.js';
import { buildAmberGelCubeSlimeVisual } from './dungeon_slimes_and_mimics/cfam_dng_amber_gel_cube_slime.js';

const TARGET_BUILDERS = Object.freeze({
  crt_desert_armored_dune_camel_charger: buildDesertDuneCamelVisual,
  mnt_des_caravan_dromedary_camel: buildCaravanDromedaryCamelVisual,
  crt_morningstar_barded_destrier_warhorse: buildMorningstarDestrierVisual,
  crt_steppe_painted_mustang_stallion: buildSteppePaintedMustangStallionVisual,
  mnt_stp_armored_steppe_steed: buildArmoredSteppeSteedVisual,
  crt_wld_meadow_spotted_fallow_buck: buildMeadowSpottedFallowBuckVisual,
  crt_meadow_sunlit_whitetail_doe: buildMeadowSunlitWhitetailDoeVisual,
  crt_silverwoods_crystal_antler_elder_stag: buildSilverwoodsCrystalAntlerElderStagVisual,
  crt_silverwoods_armored_royal_elk_steed: buildSilverwoodsRoyalElkVisual,
  cfam_for_crowned_elder_stag: buildCrownedElderStagVisual,
  crt_mount_alpine_glacier_antler_moose: buildAlpineGlacierAntlerMooseVisual,
  crt_emerald_antler_forest_warden: buildEmeraldAntlerForestWardenVisual,
  crt_rivervale_dappled_dairy_cow: buildRivervaleDappledDairyCowVisual,
  mnt_alp_frosthorn_pack_yak: buildFrosthornPackYakVisual,
  cfam_stp_wild_aurochs_bull: buildWildAurochsBullVisual,
  crt_windscar_thunderhorn_bison_bull: buildWindscarThunderhornBisonBullVisual,
  crt_meadow_wooly_bell_sheep: buildMeadowWoolyBellSheepVisual,
  crt_alpine_craghorn_ibex_buck: buildAlpineCraghornIbexBuckVisual,
  mnt_copperanvil_armored_battle_ram: buildCopperanvilArmoredBattleRamVisual,
  crt_karst_crystalback_dire_ram: buildKarstCrystalbackDireRamVisual,
  crt_emerald_bristleback_woodland_sow: buildEmeraldBristlebackWoodlandSowVisual,
  crt_copperanvil_armored_war_boar: buildCopperanvilWarBoarVisual,
  cfam_orc_war_direboar: buildOrcWarDireboarVisual,
  crt_alpine_frost_mammoth_bull: buildAlpineFrostMammothBullVisual,
  crt_alpine_borealis_dire_wolf_alpha: buildAlpineBorealisDireWolfAlphaVisual,
  crt_cinder_obsidian_hellhound_alpha: buildCinderObsidianHellhoundAlphaVisual,
  pet_highland_shepherd_collie_hound: buildHighlandShepherdCollieVisual,
  crt_village_shepherd_hearth_hound: buildVillageShepherdHearthHoundVisual,
  crt_forest_mossback_timber_owlbear: buildForestMossbackTimberOwlbearVisual,
  crt_glacier_sabretooth_snow_stalker: buildGlacierSabretoothSnowStalkerVisual,
  crt_meadow_bloom_dryad_sprite_guardian: buildMeadowBloomDryadSpriteGuardianVisual,
  crt_silverwoods_living_amber_treant_sentinel: buildLivingAmberTreantSentinelVisual,
  cfam_mar_storm_siren_harpy: buildStormSirenHarpyVisual,
  crt_auto_copperanvil_clockwork_forge_golem: buildCopperanvilClockworkForgeGolemVisual,
  cfam_udk_myconid_spore_colossus: buildMyconidSporeColossusVisual,
  cfam_dng_treasure_chest_mimic: buildTreasureChestMimicVisual,
  cfam_dng_stone_gargoyle_percher: buildStoneGargoylePercherVisual,
  cfam_dng_amber_gel_cube_slime: buildAmberGelCubeSlimeVisual,
});

export const BUCKET1_CLOUD_REPO_MAP = Object.freeze({
  c6_mnt_twin_hump_pack_camel: 'crt_desert_armored_dune_camel_charger',
  c9_pet_coral_bay_camel: 'crt_desert_armored_dune_camel_charger',
  c9_pet_goldstripe_dune_camel: 'mnt_des_caravan_dromedary_camel',
  c4_sk_fauna_bactrian_wool_camel: 'crt_desert_armored_dune_camel_charger',
  c6_mnt_barded_warhorse: 'crt_morningstar_barded_destrier_warhorse',
  c9_pet_silvermane_plate_steed: 'crt_morningstar_barded_destrier_warhorse',
  c3_sk_fauna_steppe_wild_mustang: 'crt_steppe_painted_mustang_stallion',
  c6_mnt_dapple_saddle_horse: 'mnt_stp_armored_steppe_steed',
  cfam_horse_saddle_domestic: 'crt_morningstar_barded_destrier_warhorse',
  c2_fauna_forest_sika_deer: 'crt_wld_meadow_spotted_fallow_buck',
  c4_wildlife_deer: 'crt_meadow_sunlit_whitetail_doe',
  c5_fau_forest_spotted_deer: 'crt_wld_meadow_spotted_fallow_buck',
  c6_mhe_frosthorn_stag: 'crt_silverwoods_crystal_antler_elder_stag',
  c6_mnt_antlered_stag_mount: 'crt_silverwoods_armored_royal_elk_steed',
  c9_pet_whiteear_snow_stag: 'cfam_for_crowned_elder_stag',
  c2_fauna_tundra_antler_elk: 'crt_mount_alpine_glacier_antler_moose',
  c9_pet_jadesaddle_grove_elk: 'crt_silverwoods_armored_royal_elk_steed',
  c8_end_thunderhoof_violetstag: 'crt_emerald_antler_forest_warden',
  c8_rnch_holstein_dairy_cow: 'crt_rivervale_dappled_dairy_cow',
  c6_mnt_highland_pack_yak: 'mnt_alp_frosthorn_pack_yak',
  c9_pet_starspot_highland_yak: 'mnt_alp_frosthorn_pack_yak',
  c6_mhe_redhorn_aurochs: 'cfam_stp_wild_aurochs_bull',
  c11_mhb_mon_sulfur_twinhorn_bull: 'crt_windscar_thunderhorn_bison_bull',
  c2_fauna_highland_wool_sheep: 'crt_meadow_wooly_bell_sheep',
  c4_wildlife_sheep: 'crt_meadow_wooly_bell_sheep',
  c8_rnch_thick_fleece_sheep: 'crt_meadow_wooly_bell_sheep',
  c10_amb_alpine_bighorn_sheep: 'crt_alpine_craghorn_ibex_buck',
  c5_fau_cliff_mountain_goat: 'crt_alpine_craghorn_ibex_buck',
  c6_mnt_ironhorn_battle_ram: 'mnt_copperanvil_armored_battle_ram',
  c9_pet_redmane_crag_ram: 'crt_karst_crystalback_dire_ram',
  c2_fauna_bramble_wild_boar: 'crt_emerald_bristleback_woodland_sow',
  c10_amb_broadleaf_wild_boar: 'crt_emerald_bristleback_woodland_sow',
  cfam_boar_bramble_wild: 'crt_emerald_bristleback_woodland_sow',
  c11_mhb_mon_ironmane_splitwood_boar: 'crt_copperanvil_armored_war_boar',
  c6_mhe_obsidian_boar: 'cfam_orc_war_direboar',
  c2_fauna_frost_woolly_mammoth: 'crt_alpine_frost_mammoth_bull',
  c7_apex_icecrown_mammoth: 'crt_alpine_frost_mammoth_bull',
  c8_end_frostbone_archmammoth: 'crt_alpine_frost_mammoth_bull',
  c2_fauna_northern_grey_wolf: 'crt_alpine_borealis_dire_wolf_alpha',
  c11_mhb_mon_frostfang_tundra_wolf: 'crt_alpine_borealis_dire_wolf_alpha',
  c6_mnt_northland_frost_wolf: 'crt_alpine_borealis_dire_wolf_alpha',
  c9_pet_frostblue_mane_wolf: 'crt_alpine_borealis_dire_wolf_alpha',
  c11_mhb_mon_obsidian_bonecrush_hound: 'crt_cinder_obsidian_hellhound_alpha',
  c2_pet_border_shepherd_dog: 'pet_highland_shepherd_collie_hound',
  c5_pet_pasture_sheepdog: 'crt_village_shepherd_hearth_hound',
  c8_rnch_homestead_sheepdog: 'crt_village_shepherd_hearth_hound',
  c6_mhe_shadow_strigibear: 'crt_forest_mossback_timber_owlbear',
  c7_apex_avalanche_sabertooth: 'crt_glacier_sabretooth_snow_stalker',
  cfam_dryad_base: 'crt_meadow_bloom_dryad_sprite_guardian',
  cfam_dryad_elite: 'crt_meadow_bloom_dryad_sprite_guardian',
  cfam_treant_base: 'crt_silverwoods_living_amber_treant_sentinel',
  cfam_harpy_base: 'cfam_mar_storm_siren_harpy',
  c4_ca_mon_steam_slag_furnace_golem: 'crt_auto_copperanvil_clockwork_forge_golem',
  c2_mon_sporelight_walking_myconid_guard: 'cfam_udk_myconid_spore_colossus',
  c2_mon_treasure_chest_hermit_mimic: 'cfam_dng_treasure_chest_mimic',
  c2_mon_golden_belfry_gargoyle_sentry: 'cfam_dng_stone_gargoyle_percher',
  c2_mon_stalactite_amber_gel_slime: 'cfam_dng_amber_gel_cube_slime',
});

export const CLOUD_REPO_NAMES = Object.freeze({
  cfam_dng_amber_gel_cube_slime: '琥珀凝胶魔方',
  cfam_dng_stone_gargoyle_percher: '石翼石像鬼',
  cfam_dng_treasure_chest_mimic: '宝箱拟态怪',
  cfam_for_crowned_elder_stag: '苔冠古森白鹿王',
  cfam_mar_storm_siren_harpy: '岚潮塞壬海妖',
  cfam_orc_war_direboar: '红牙披甲战猪',
  cfam_stp_wild_aurochs_bull: '荒原巨角原牛公',
  cfam_udk_myconid_spore_colossus: '幽蕈孢子巨像',
  crt_alpine_borealis_dire_wolf_alpha: '极光冰脊雪原恐狼王',
  crt_alpine_craghorn_ibex_buck: '岩角苍灰雄羱羊',
  crt_alpine_frost_mammoth_bull: '霜峰长毛巨猛犸',
  crt_auto_copperanvil_clockwork_forge_golem: '铜砧发条熔炉魔像',
  crt_cinder_obsidian_hellhound_alpha: '灰烬黑曜地狱犬王',
  crt_copperanvil_armored_war_boar: '铜砧重甲战猪',
  crt_desert_armored_dune_camel_charger: '沙海披甲战驼',
  crt_emerald_antler_forest_warden: '翠角森卫古鹿',
  crt_emerald_bristleback_woodland_sow: '翠林赤鬃野母猪',
  crt_forest_mossback_timber_owlbear: '古松苔背枭熊',
  crt_glacier_sabretooth_snow_stalker: '冰隙剑齿雪猞',
  crt_karst_crystalback_dire_ram: '晶脊岩角巨羊',
  crt_meadow_bloom_dryad_sprite_guardian: '花野白桦花灵守卫',
  crt_meadow_sunlit_whitetail_doe: '暖阳白尾母鹿',
  crt_meadow_wooly_bell_sheep: '草甸绒毛铜铃绵羊',
  crt_morningstar_barded_destrier_warhorse: '晨星披甲战马',
  crt_mount_alpine_glacier_antler_moose: '凛峰霜角巨驼鹿',
  crt_rivervale_dappled_dairy_cow: '河谷花斑奶牛',
  crt_silverwoods_armored_royal_elk_steed: '银林御冕巨鹿',
  crt_silverwoods_crystal_antler_elder_stag: '银林晶角古鹿',
  crt_silverwoods_living_amber_treant_sentinel: '银林琥珀树卫',
  crt_steppe_painted_mustang_stallion: '风原栗白花斑野马',
  crt_village_shepherd_hearth_hound: '乡村暖炉牧羊犬',
  crt_windscar_thunderhorn_bison_bull: '风痕雷角野牛王',
  crt_wld_meadow_spotted_fallow_buck: '草甸梅花掌角黇鹿',
  mnt_alp_frosthorn_pack_yak: '霜角高山驮牦牛',
  mnt_copperanvil_armored_battle_ram: '铜砧赤鞍战羊',
  mnt_des_caravan_dromedary_camel: '商队单峰骆驼',
  mnt_stp_armored_steppe_steed: '披甲草原战马',
  pet_highland_shepherd_collie_hound: '高地牧羊柯利犬',
});

export const BUCKET1_LEGACY_IDS = Object.freeze(Object.keys(BUCKET1_CLOUD_REPO_MAP));

/**
 * Active visual delegations after user Compare57 review (2026-12-28):
 * ONLY `keep_cloud` entries delegate their canonical `buildVisual` to the
 * Cloud Repo builder. All other 56 entries remain un-delegated so their own
 * distinct legacy models render while Compare57 keeps all 57 pairs intact.
 */
export const BUCKET1_ACTIVE_DELEGATIONS = Object.freeze({
  c9_pet_coral_bay_camel: 'crt_desert_armored_dune_camel_charger',
});

export const BUCKET1_HOST_PACK_IDS = Object.freeze([
  'pack_c10_ambient_wildlife_and_critters',
  'pack_c11_mh_ecosystem_mid_tier_beasts',
  'pack_c2_fauna_natural_wildlife',
  'pack_c2_monsters_isekai_ecology',
  'pack_c2_pets_companions',
  'pack_c3_culture_steppe_nomad_khanate',
  'pack_c4_culture_copperanvil_deepforge_railworks',
  'pack_c4_culture_steppe_naadam_caravan_bazaar',
  'pack_c6_mh_monster_ecology_parts',
  'pack_c6_wow_mounts_caravans_companions',
  'pack_c7_mh_apex_monsters_and_gear',
  'pack_c8_mh_subspecies_and_endgame_gear',
  'pack_c8_ranch_livestock_pets_and_coops',
  'pack_c9_rare_color_morph_companions',
  'pack_fauna_creature_families_core',
  'pack_fauna_creature_families_expansion',
  'pack_fauna_creature_families_wildlife',
]);

const BUCKET1_LEGACY_ORDER = new Map(BUCKET1_LEGACY_IDS.map((id, idx) => [id, idx]));
const _comparisonPairsByLegacyId = new Map();

function wrapDelegatedEntry(entry) {
  if (!entry || typeof entry.id !== 'string') return entry;
  const targetId = BUCKET1_CLOUD_REPO_MAP[entry.id];
  if (!targetId) return entry;
  const targetBuilder = TARGET_BUILDERS[targetId];
  if (typeof targetBuilder !== 'function') {
    throw new Error(`Missing Bucket 1 Cloud Repo builder for ${entry.id} -> ${targetId}`);
  }

  const legacyBuildVisual =
    typeof entry.buildVisual === 'function'
      ? entry.buildVisual
      : typeof entry.build === 'function'
        ? entry.build
        : null;

  const buildLazy = (ctx = {}) => {
    const opts = ctx && typeof ctx === 'object' ? ctx : {};
    const handle = targetBuilder({ ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 });
    if (handle && typeof handle === 'object') {
      const root = handle.object3D ?? handle.root;
      if (root && typeof root === 'object') {
        root.userData = {
          ...(root.userData ?? {}),
          delegatedFromCloudRepoId: targetId,
          canonicalAssetId: entry.id,
        };
      }
      if (handle.stats && typeof handle.stats === 'object') {
        handle.stats.delegatedFromCloudRepoId = targetId;
      }
    }
    return handle;
  };

  const orderIndex = BUCKET1_LEGACY_ORDER.get(entry.id) ?? _comparisonPairsByLegacyId.size;
  _comparisonPairsByLegacyId.set(
    entry.id,
    Object.freeze({
      index: orderIndex,
      legacyId: entry.id,
      legacyName: entry.name || entry.id,
      legacyNameEn: entry.nameEn || '',
      legacyCategory: entry.category || 'creature',
      cloudId: targetId,
      cloudName: CLOUD_REPO_NAMES[targetId] || targetId,
      legacyBuildVisual,
      cloudBuildVisual: buildLazy,
      motionProfile: entry.motionProfile ?? null,
      legacyMotionFit: entry.motionFit ?? null,
      availableActions: entry.availableActions ?? null,
      creatureMeta: entry.creatureMeta ?? null,
    })
  );

  const activeTargetId = BUCKET1_ACTIVE_DELEGATIONS[entry.id];
  if (!activeTargetId) {
    return entry;
  }

  return Object.freeze({
    ...entry,
    delegatedFromCloudRepoId: activeTargetId,
    // Clear legacy motionFit so runtime/motion gates derive against the real Cloud Repo rig.
    motionFit: null,
    buildVisual: buildLazy,
    ...(typeof entry.build === 'function' ? { build: buildLazy } : {}),
  });
}

/**
 * Non-catalog side-by-side comparison helper returning all loaded Bucket-1
 * legacy-vs-Cloud-Repo creature pairs in deterministic order (0..56) without
 * attaching any dual-variant fields to canonical catalog entries.
 */
export function getBucket1ComparisonPairs() {
  const out = [];
  for (let i = 0; i < BUCKET1_LEGACY_IDS.length; i += 1) {
    const pair = _comparisonPairsByLegacyId.get(BUCKET1_LEGACY_IDS[i]);
    if (pair) out.push(pair);
  }
  return Object.freeze(out);
}

export function applyBucket1CloudRepoEntries(entries) {
  if (!Array.isArray(entries)) return entries;
  let changed = false;
  const wrapped = entries.map((entry) => {
    const next = wrapDelegatedEntry(entry);
    if (next !== entry) changed = true;
    return next;
  });
  return changed ? Object.freeze(wrapped) : entries;
}

export function applyBucket1CloudRepoPack(pack) {
  if (!pack || !Array.isArray(pack.entries)) return pack;
  const nextEntries = applyBucket1CloudRepoEntries(pack.entries);
  if (nextEntries === pack.entries) return pack;
  return Object.freeze({
    ...pack,
    entries: nextEntries,
  });
}
