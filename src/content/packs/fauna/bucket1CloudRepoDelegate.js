/**
 * @file src/content/packs/fauna/bucket1CloudRepoDelegate.js
 * Bucket 1 Direct Replace / Dedup delegate (`57` legacy baseline creature IDs ->
 * `38` superior Cloud Repo Wave 2-18 builders).
 *
 * Architectural contract:
 * - Preserves every host pack ID, legacy entry ID, Chinese/English display name,
 *   category, world tags, and two-tier catalog counts (`3,074` baseline + `1,016`
 *   expansion = `4,090` enabled entries) so zero Rust/Godot/quest/hunting/motion
 *   references or locked count assertions break.
 * - Replaces `buildVisual(ctx)` (and `build(ctx)` if present) lazily with the
 *   mapped Cloud Repo Wave 2-18 builder — zero `AnatomyLoft`, zero `coatFlowRelief`,
 *   zero `matte_voxel`, zero `seamGap`, zero `flatCap`, and canonical `eye_cornea`
 *   (ID 30) or Style B `eye_luminous` (ID 33).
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

function wrapDelegatedEntry(entry) {
  if (!entry || typeof entry.id !== 'string') return entry;
  const targetId = BUCKET1_CLOUD_REPO_MAP[entry.id];
  if (!targetId) return entry;
  const targetBuilder = TARGET_BUILDERS[targetId];
  if (typeof targetBuilder !== 'function') {
    throw new Error(`Missing Bucket 1 Cloud Repo builder for ${entry.id} -> ${targetId}`);
  }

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

  return Object.freeze({
    ...entry,
    delegatedFromCloudRepoId: targetId,
    // Clear legacy motionFit so runtime/motion gates derive against the real Cloud Repo rig.
    motionFit: null,
    buildVisual: buildLazy,
    ...(typeof entry.build === 'function' ? { build: buildLazy } : {}),
  });
}

export function applyBucket1CloudRepoEntries(entries) {
  if (!Array.isArray(entries)) return entries;
  return Object.freeze(entries.map(wrapDelegatedEntry));
}

export function applyBucket1CloudRepoPack(pack) {
  if (!pack || !Array.isArray(pack.entries)) return pack;
  return Object.freeze({
    ...pack,
    entries: applyBucket1CloudRepoEntries(pack.entries),
  });
}
