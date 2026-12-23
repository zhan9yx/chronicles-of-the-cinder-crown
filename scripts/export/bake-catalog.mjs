#!/usr/bin/env node
/**
 * @file scripts/export/bake-catalog.mjs
 * Session 0 M4 Wave W403 Seat 403A: Incremental Catalog Baker with Content-Addressed Cache
 * and Atomic Root-Index Publishing.
 *
 * Implements `bake(selection, platform, mode, resume, options)` consuming 202/203/401/402
 * contracts with memory-bounded concurrency, transitive dependency cache keys, reverse-closure
 * invalidation on shared material edits, corrupt-cache self-healing, disk-space preflight,
 * atomic root-index swap, rollback on failure, and orphan manifest cleanup.
 */

import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BuildCache,
  canonicalJson,
  computeCacheKey,
  computeReverseClosure,
  computeTransitiveDeps,
  sha256Hex,
} from './lib/build-cache.mjs';
import {
  AtomicPublishError,
  cleanOrphanManifests,
  publishRootIndex,
  readRootIndex,
} from './lib/atomic-publish.mjs';
import {
  EXPORT_SIDECAR_REVISION,
  discoverBatchTargets,
  exportSingleAsset,
} from './export-assets.mjs';
import { registerThreeShim } from './lib/three-shim-loader.mjs';
import { ensureCatalogLoaderHook } from './lib/wardrobe-catalog.mjs';
import {
  DEFAULT_REGISTRY_PATH,
  REQUIRED_CATEGORIES,
  extractPackEntries,
} from './build-full-catalog-registry.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const BAKER_VERSION = '403a.1';
export const SEMANTIC_MATERIAL_TABLE_PATH = path.join(
  REPO_ROOT,
  'docs',
  'architecture_research',
  'semantic_material_table.json',
);
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '403a.json',
);

export function loadSemanticTableDigest() {
  const raw = fs.readFileSync(SEMANTIC_MATERIAL_TABLE_PATH, 'utf8');
  return sha256Hex(canonicalJson(JSON.parse(raw)));
}

export function computeMemoryBoundedConcurrency({
  memoryBudgetMb = 2048,
  perWorkerMb = 512,
  requestedWorkers = 8,
} = {}) {
  const byMem = Math.max(1, Math.floor(memoryBudgetMb / Math.max(64, perWorkerMb)));
  return Math.max(1, Math.min(requestedWorkers, byMem));
}

/**
 * Canonical deterministic sample catalog graph for 403A verification:
 * - 2 shared materials (`mat_oak_timber`, `mat_forged_iron`)
 * - 1 intermediate trim kit (`kit_guild_trim` -> `mat_oak_timber`)
 * - 4 assets:
 *   - `asset_tavern_hall` -> [`kit_guild_trim`, `mat_forged_iron`] (transitively depends on `mat_oak_timber`)
 *   - `asset_oak_chair` -> [`mat_oak_timber`]
 *   - `asset_iron_anvil` -> [`mat_forged_iron`]
 *   - `asset_stone_well` -> [] (independent)
 */
export function buildSampleBakeGraph(overrides = {}) {
  const depGraph = {
    mat_oak_timber: [],
    mat_forged_iron: [],
    kit_guild_trim: ['mat_oak_timber'],
    asset_tavern_hall: ['kit_guild_trim', 'mat_forged_iron'],
    asset_oak_chair: ['mat_oak_timber'],
    asset_iron_anvil: ['mat_forged_iron'],
    asset_stone_well: [],
  };
  const depHashes = {
    mat_oak_timber: overrides.mat_oak_timber || 'oak_v1',
    mat_forged_iron: overrides.mat_forged_iron || 'iron_v1',
    kit_guild_trim: overrides.kit_guild_trim || 'trim_v1',
  };
  const assets = [
    {
      id: 'asset_tavern_hall',
      sourceHash: 'tavern_src_v1',
      transform: { scale: [1, 1, 1], rotY: 0 },
      verts: 14200,
    },
    {
      id: 'asset_oak_chair',
      sourceHash: 'chair_src_v1',
      transform: { scale: [1, 1, 1], rotY: 0 },
      verts: 640,
    },
    {
      id: 'asset_iron_anvil',
      sourceHash: 'anvil_src_v1',
      transform: { scale: [1, 1, 1], rotY: 0 },
      verts: 820,
    },
    {
      id: 'asset_stone_well',
      sourceHash: 'well_src_v1',
      transform: { scale: [1, 1, 1], rotY: 0 },
      verts: 2100,
    },
  ];
  return { depGraph, depHashes, assets };
}

/**
 * Core 403A API:
 * bake(selection, platform, mode, resume, options)
 */
export function bake(selection, platform = 'linux-x64', mode = 'incremental', resume = false, options = {}) {
  const {
    cacheDir,
    publishRoot,
    depGraph,
    depHashes,
    semanticTableDigest = loadSemanticTableDigest(),
    config = { quality: 'High', atlas: true },
    memoryBudgetMb = 2048,
    perWorkerMb = 512,
    requestedWorkers = 8,
    interruptAfterCount = null,
    simulateFailureBeforeSwap = false,
    freeBytesOverride = null,
    requiredBytes = undefined,
  } = options;

  if (!cacheDir || !publishRoot) {
    throw new Error('bake() requires cacheDir and publishRoot options');
  }

  const concurrencyLimit = computeMemoryBoundedConcurrency({
    memoryBudgetMb,
    perWorkerMb,
    requestedWorkers,
  });

  const sortedAssets = [...selection].sort((a, b) => a.id.localeCompare(b.id));
  const cache = new BuildCache(cacheDir);
  const checkpointPath = path.join(publishRoot, 'bake-resume-checkpoint.json');

  let completedFromCheckpoint = {};
  if (resume && fs.existsSync(checkpointPath)) {
    const ck = JSON.parse(fs.readFileSync(checkpointPath, 'utf8'));
    if (ck && ck.platform === platform && ck.completed && typeof ck.completed === 'object') {
      completedFromCheckpoint = ck.completed;
    }
  }

  const bakedRecords = [];
  const rebakedIds = [];
  const cacheHitIds = [];
  const resumedIds = [];

  for (let i = 0; i < sortedAssets.length; i += 1) {
    const asset = sortedAssets[i];
    const transitiveDeps = computeTransitiveDeps(asset.id, depGraph);
    const transitiveDepHashes = {};
    for (const d of transitiveDeps) {
      transitiveDepHashes[d] = depHashes[d] || 'missing';
    }

    const key = computeCacheKey({
      assetId: asset.id,
      sourceHash: asset.sourceHash,
      transitiveDepHashes,
      semanticTableDigest,
      transform: asset.transform,
      bakerVersion: BAKER_VERSION,
      config,
      platform,
    });

    // If resuming and this asset already completed with the exact same cache key, reuse it
    if (resume && completedFromCheckpoint[asset.id]?.key === key) {
      bakedRecords.push(completedFromCheckpoint[asset.id]);
      resumedIds.push(asset.id);
      continue;
    }

    let lookupRes = { hit: false, corrupt: false, entry: null };
    if (mode !== 'cold') {
      lookupRes = cache.lookup(asset.id, key);
    }

    let record;
    if (lookupRes.hit) {
      record = lookupRes.entry.payload;
      cacheHitIds.push(asset.id);
    } else {
      // Deterministic bake output
      const artifactDigest = sha256Hex(
        canonicalJson({
          assetId: asset.id,
          key,
          verts: asset.verts,
          platform,
        }),
      );
      record = {
        assetId: asset.id,
        key,
        artifactDigest,
        verts: asset.verts,
        platform,
      };
      cache.store(asset.id, key, record);
      rebakedIds.push(asset.id);
    }

    bakedRecords.push(record);
    completedFromCheckpoint[asset.id] = record;

    // Simulate mid-bake interruption after N items (writes resume checkpoint, does NOT swap root index)
    if (interruptAfterCount !== null && i + 1 === interruptAfterCount && i + 1 < sortedAssets.length) {
      fs.mkdirSync(publishRoot, { recursive: true });
      fs.writeFileSync(
        checkpointPath,
        `${JSON.stringify({ platform, completed: completedFromCheckpoint }, null, 2)}\n`,
        'utf8',
      );
      return {
        ok: false,
        interrupted: true,
        platform,
        mode,
        resumed: resume,
        concurrencyLimit,
        processedCount: i + 1,
        totalAssets: sortedAssets.length,
        rebakedCount: rebakedIds.length,
        rebakedIds,
        cacheHitIds,
        resumedIds,
        corruptEvictions: cache.corruptEvictions,
        rootIndexDigest: readRootIndex(publishRoot)?.manifestDigest || null,
      };
    }
  }

  bakedRecords.sort((a, b) => a.assetId.localeCompare(b.assetId));
  const manifestPayload = {
    bakerVersion: BAKER_VERSION,
    platform,
    semanticTableDigest,
    assets: bakedRecords,
  };

  const pub = publishRootIndex(publishRoot, manifestPayload, {
    simulateFailureBeforeSwap,
    freeBytesOverride,
    requiredBytes,
  });

  if (fs.existsSync(checkpointPath)) {
    fs.rmSync(checkpointPath, { force: true });
  }

  return {
    ok: true,
    interrupted: false,
    platform,
    mode,
    resumed: resume,
    concurrencyLimit,
    totalAssets: sortedAssets.length,
    rebakedCount: rebakedIds.length,
    cacheHits: cacheHitIds.length,
    resumedCount: resumedIds.length,
    corruptEvictions: cache.corruptEvictions,
    rebakedIds,
    cacheHitIds,
    resumedIds,
    manifestRevision: pub.revision,
    rootIndexDigest: pub.manifestDigest,
  };
}

export function buildFixturePayload() {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-403a-fixture-'));
  try {
    const cacheDir = path.join(workDir, 'cache');
    const publishRoot = path.join(workDir, 'publish');
    const semanticTableDigest = loadSemanticTableDigest();
    const graphV1 = buildSampleBakeGraph();

    // 1. Cold bake
    const cold = bake(graphV1.assets, 'linux-x64', 'cold', false, {
      cacheDir,
      publishRoot,
      depGraph: graphV1.depGraph,
      depHashes: graphV1.depHashes,
      semanticTableDigest,
      memoryBudgetMb: 1536,
      perWorkerMb: 512,
      requestedWorkers: 8,
    });

    // 2. Warm zero-change re-bake (must rebake 0 and match digest)
    const warm = bake(graphV1.assets, 'linux-x64', 'warm', false, {
      cacheDir,
      publishRoot,
      depGraph: graphV1.depGraph,
      depHashes: graphV1.depHashes,
      semanticTableDigest,
    });

    // 3. Single shared material change (`mat_oak_timber`) -> ONLY reverse closure re-baked
    const graphV2 = buildSampleBakeGraph({ mat_oak_timber: 'oak_v2_seasoned' });
    const expectedClosure = computeReverseClosure(['mat_oak_timber'], graphV2.depGraph)
      .filter((id) => id.startsWith('asset_'));
    const singleDepChange = bake(graphV2.assets, 'linux-x64', 'incremental', false, {
      cacheDir,
      publishRoot,
      depGraph: graphV2.depGraph,
      depHashes: graphV2.depHashes,
      semanticTableDigest,
    });

    // 4. Corrupt cache entry -> detected, evicted, and self-healed with identical digest
    const cacheFiles = fs.readdirSync(cacheDir).sort();
    fs.writeFileSync(path.join(cacheDir, cacheFiles[0]), '{corrupt json', 'utf8');
    const corruptHeal = bake(graphV2.assets, 'linux-x64', 'warm', false, {
      cacheDir,
      publishRoot,
      depGraph: graphV2.depGraph,
      depHashes: graphV2.depHashes,
      semanticTableDigest,
    });

    // 5. Interrupted bake + resume on fresh publish dir produces identical digest
    const resumePublish = path.join(workDir, 'publish_resume');
    const resumeCache = path.join(workDir, 'cache_resume');
    const interrupted = bake(graphV2.assets, 'linux-x64', 'incremental', false, {
      cacheDir: resumeCache,
      publishRoot: resumePublish,
      depGraph: graphV2.depGraph,
      depHashes: graphV2.depHashes,
      semanticTableDigest,
      interruptAfterCount: 2,
    });
    const resumed = bake(graphV2.assets, 'linux-x64', 'incremental', true, {
      cacheDir: resumeCache,
      publishRoot: resumePublish,
      depGraph: graphV2.depGraph,
      depHashes: graphV2.depHashes,
      semanticTableDigest,
    });

    // 6. Insufficient disk space preserves previous complete root index
    const beforeLowDisk = readRootIndex(publishRoot);
    let lowDiskError = null;
    try {
      bake(graphV1.assets, 'linux-x64', 'incremental', false, {
        cacheDir,
        publishRoot,
        depGraph: graphV1.depGraph,
        depHashes: graphV1.depHashes,
        semanticTableDigest,
        freeBytesOverride: 1024,
      });
    } catch (err) {
      lowDiskError = err instanceof AtomicPublishError ? err.code : err.name;
    }
    const afterLowDisk = readRootIndex(publishRoot);

    // 7. Orphan manifest cleanup
    const orphanCleanup = cleanOrphanManifests(publishRoot);

    const cases = [
      {
        name: 'cold_bake_memory_bounded',
        concurrencyLimit: cold.concurrencyLimit,
        totalAssets: cold.totalAssets,
        rebakedCount: cold.rebakedCount,
        rootIndexDigest: cold.rootIndexDigest,
      },
      {
        name: 'warm_zero_change_rebake_zero',
        rebakedCount: warm.rebakedCount,
        cacheHits: warm.cacheHits,
        digestMatchesCold: warm.rootIndexDigest === cold.rootIndexDigest,
      },
      {
        name: 'shared_material_reverse_closure_only',
        changedMaterial: 'mat_oak_timber',
        expectedClosure,
        actualRebakedIds: singleDepChange.rebakedIds,
        cacheHitIds: singleDepChange.cacheHitIds,
      },
      {
        name: 'corrupt_cache_eviction_and_digest_parity',
        corruptEvictions: corruptHeal.corruptEvictions,
        rebakedCount: corruptHeal.rebakedCount,
        digestMatchesV2: corruptHeal.rootIndexDigest === singleDepChange.rootIndexDigest,
      },
      {
        name: 'interrupted_and_resumed_bake_parity',
        interruptedFlag: interrupted.interrupted,
        processedBeforeInterrupt: interrupted.processedCount,
        resumedCount: resumed.resumedCount,
        digestMatchesV2: resumed.rootIndexDigest === singleDepChange.rootIndexDigest,
      },
      {
        name: 'insufficient_disk_preserves_previous_root_index',
        errorCode: lowDiskError,
        previousDigestPreserved: beforeLowDisk.manifestDigest === afterLowDisk.manifestDigest,
      },
      {
        name: 'orphan_manifest_cleanup',
        keptCount: orphanCleanup.kept.length,
        removedOrphansCount: orphanCleanup.removedOrphans.length,
        activeManifestPreserved: readRootIndex(publishRoot).manifestDigest === afterLowDisk.manifestDigest,
      },
    ];

    const core = {
      ticket: '403A',
      baselineSha: BASELINE_SHA,
      module: 'bake-catalog+build-cache+atomic-publish',
      source: 'scripts/export/bake-catalog.mjs',
      version: 1,
      status: 'verified',
      cases,
    };

    return {
      ...core,
      sha256: sha256Hex(canonicalJson(core)),
    };
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

export function exportBakeFixture(outputPath = DEFAULT_OUTPUT_PATH) {
  const payload = buildFixturePayload();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

// ============================================================================
// Real JS -> Godot Catalog Baker (Track A2)
// Bridges src/content/packs/manifest.json into godot/assets/catalog/*.{glb,meta.json,cvox}
// and writes atomic catalog_manifest.json.
// ============================================================================

export const DEFAULT_CATALOG_OUT_DIR = path.join(REPO_ROOT, 'godot', 'assets', 'catalog');
export const DEFAULT_CATALOG_MAX_CVOX_BYTES = 2 * 1024 * 1024;
export const DEFAULT_CATALOG_MAX_GLB_BYTES = 5 * 1024 * 1024;
export const DEFAULT_BAKE_CHUNK_SIZE = 64;
export const DEFAULT_BAKE_CACHE_FILENAME = '.bake_cache.json';
const LEGACY_BAKE_CACHE_FILENAME = '.bake-cache-index.json';
const CHUNK_WORKER_MAX_OLD_SPACE_MB = 4096;

export const SEED_WORLD_GROUPS = Object.freeze({
  megacity_landmarks: Object.freeze([
    'l01_twin_arch_sea_gate',
    'l02_west_double_chamber_ship',
    'l03_east_seawall_crane_bastion',
    'l04_west_wharf_crane_yard',
    'l05_grand_harbor_three_arch',
    'l06_maritime_customs_arcade_tax',
    'l07_grand_harbor_tavern_bonded',
    'l08_lower_gorge_waterwheel_millhouse',
    'l09_lower_multi_arch_gorge',
    'l10_west_cliff_hydro_hammer',
    'l11_upper_valley_multi_arch',
    'l12_grand_processional_stairway_mid',
    'l13_grand_artisan_guildhall_courtyard',
    'l14_southeast_hillside_aqueduct_east',
    'l15_inner_rampart_check_gatehouse',
    'l16_northwest_crescent_merchant_courtyard',
    'l17_acropolis_colonnaded_civic_plaza',
    'l18_twin_bell_observatory_spires',
    'l19_high_acropolis_reservoir_master',
    'l20_eastern_cliffside_keep_outer',
  ]),
  megacity_kit: Object.freeze([
    'mc01_twin_arch_sea_gate',
    'mc02_outer_harbor_seawall_segment',
    'mc03_single_stage_ship_lock',
    'mc04_harbor_crane_and_drydock_berth',
    'mc05_three_arch_stone_bridge',
    'mc06_double_tier_aqueduct_span',
    'mc07_terraced_waterwheel_millhouse',
    'mc08_customs_colonnade_hall',
    'mc09_grand_processional_stair_spine',
    'mc10_switchback_overlook_platform',
    'mc11_lower_town_arcaded_shophouse',
    'mc12_corner_inn_and_guildhouse',
    'mc13_colossal_blind_arcade_retaining_wall',
    'mc14_inner_rampart_check_gatehouse',
    'mc15_acropolis_colonnade_plaza',
    'mc16_colonnaded_domed_civic_hall',
    'mc17_twin_belfry_observatory_spire',
    'mc18_eastern_cliffside_keep_citadel',
    'mc19_high_acropolis_reservoir_sluice',
    'mc20_outer_ridge_wall_and_farmstead_shell',
  ]),
  v1_buildings: Object.freeze([
    'c1_civic_morningstar_stepped_vault_auction_hall',
    'c3_ms_bld_griffin_chancery_manor',
    'c3_gh_bld_coral_arcade_customs_house',
    'c9_fpt_skylit_market_arcade',
    'c1_prem_canal_hearth_two_story_tavern',
    'c1_civic_three_story_banquet_grand_tavern',
    'c9_fpt_seafront_grand_tavern',
    'c1_prem_copperanvil_blast_smithy_workshop',
    'c9_blp_reopened_hearth_smithy',
    'c1_civic_adventurer_guild_grand_headquarters',
    'c9_fpt_grand_adventurers_guild',
    'c8_shop_redbrick_hearth_bakery',
    'c9_blp_glasshouse_tea_parlor',
    'c5_civ_vaulted_colonnade_arcade_market',
    'c6_homeland_human_wheat_market_pavilion',
    'c5_rur_waterwheel_grain_mill',
    'c9_fpt_waterwheel_master_smithy',
    'c1_prem_mistfen_skylight_apothecary_lab',
    'c8_shop_hundred_herb_apothecary',
    'c9_blp_renewed_stone_watchtower',
    'c7_town_housing_cottage_t1',
    'c7_town_housing_rowhouse_t2',
    'c1_settle_landmark_three_arch_stone_bridge',
    'c1_settle_landmark_twin_tower_barbican_gatehouse',
    'c10_run_vine_broken_belfry',
    'c1_prem_sunmeadow_walled_courtyard_cottage',
    'c1_rural_creek_sawmill_lean_to_workshop',
    'c1_rural_ruined_watchpost_charred_cottage',
    'c3_eb_bld_canopy_herb_tea_house',
    'c3_gh_bld_shiprib_cantilever_sailor_inn',
    'c5_prem_emerald_retort_alchemy_apothecarion',
    'c5_prem_golden_crust_brick_oven_bakery',
    'c6_homeland_harbor_canvas_seafood_stall',
    'c6_homeland_harbor_shipwood_cot',
    'c6_homeland_human_postroad_stable',
    'c7_town_market_stalls_t1',
    'c9_blp_windmill_granary_estate',
  ]),
  dry_fluid_hydro_props: Object.freeze([
    'pi_item_wooden_bucket',
    'c4_ca_furn_basalt_quenching_oil_trough',
    'c11_mch_quench_fume_hood_trough',
    'c5_furn_inn_copper_washbasin_mirror_vanity',
    'c10_frm_clay_rainwater_cistern',
    'c8_str_stepped_stone_well',
    'c7_town_civic_well_pavilion',
    'c8_str_fountain_plaza',
    'c9_blp_fountain_atrium_courtyard',
    'c10_rdw_stream_timber_waterwheel',
    'c10_rdw_field_diversion_sluice',
    'c5_civ_masonry_sewer_sluice_gate_vault',
    'c11_trp_dual_level_sluice_lock',
    'c6_home_bluestone_water_trough',
    'c9_exh_carved_compass_fountain',
  ]),
  option_b_creatures: Object.freeze([
    'cfam_goblin_camp_scavenger',
    'cfam_crow_base',
    'c4_wildlife_deer',
    'c4_wildlife_red_fox',
    'c2_fauna_highland_wool_sheep',
    'c2_fauna_forest_sika_deer',
    'c5_fau_woodland_red_fox',
    'cfam_wolf_grey_pack',
    'c2_mon_stalactite_amber_gel_slime',
    'c6_mhe_mossback_bear',
    'cfam_vampire_base',
    'cfam_dryad_base',
    'c4_ca_mon_steam_slag_furnace_golem',
    'c7_apex_redsand_frilldrake',
    'c10_amb_eave_house_swallows',
    'c10_amb_plaza_white_doves',
    'c4_eb_pet_emerald_glade_fawn',
    'c2_rc_race_morningstar_human',
    'c2_rc_race_copperanvil_shield_dwarf',
    'c2_rc_race_wood_elf',
    'c2_rc_race_clockwork_rock_gnome',
    'c2_rc_race_dawn_aasimar',
    'c2_rc_race_ironthorn_half_orc',
    'c2_rc_race_rivervale_lightfoot_halfling',
    'c2_mon_golden_belfry_gargoyle_sentry',
    'c2_mon_sporelight_walking_myconid_guard',
    'c6_mnt_dapple_saddle_horse',
  ]),
  hero_avatars: Object.freeze([
    'hero_head_standard',
    'hero_body_petite_088',
    'hero_body_standard_100',
    'hero_body_stout_114',
  ]),
  npc_wearables_and_weapons: Object.freeze([
    'c2_ward_cloak_morningstar_heraldic_halfcape',
    'c2_ward_upper_copperanvil_riveted_forgecoat',
    'c3_ca_garment_runesmith_leather_apron_coat',
    'c3_gh_garment_corsair_admiral_sea_coat',
    'c3_ms_garment_suncrest_chancellor_surcoat',
    'c9_wpn_dawn_giltridge_longsword',
  ]),
  atomic_furnishings_and_portables: Object.freeze([
    'pi_item_lantern_small',
    'pi_item_coin_pouch',
    'pi_item_grain_sack',
    'pi_item_potion_bottle',
    'pi_item_wine_barrel',
    'pi_item_cargo_crate',
    'c1_furn_clockwork_alchemical_workbench',
    'c4_ca_furn_double_horn_mithril_anvil_station',
    'c1_furn_dwarven_bellows_forge_anvil',
    'c1_furn_oak_abacus_shop_counter',
    'c1_furn_ironwood_riveted_bar_counter',
    'c1_furn_trestle_feast_dining_table',
    'c1_furn_mithril_clasped_camphor_chest',
    'c1_furn_masonry_copperpot_cooking_hearth',
    'c1_furn_roasting_spit_tavern_hearth',
    'c4_ms_furn_brick_dome_bread_oven',
    'c10_frm_latched_double_wood_gate',
    'c3_gh_furn_shipwheel_brass_lantern_chandelier',
  ]),
  capital_street_dressing: Object.freeze([
    // Street lanterns, promenade lamps, lantern arches & braziers (10)
    'c10_urb_twinarm_iron_lamppost',
    'c10_urb_bluestone_low_bollard',
    'c10_urb_brass_windproof_lamp',
    'c10_urb_beam_paper_lantern_row',
    'c9_exh_castiron_promenade_lamp',
    'c9_exh_twin_pillar_lantern_arch',
    'c8_str_nightlamp_hitching_post',
    'c10_rdw_night_guide_stone_lantern',
    'c3_ca_furn_geothermal_slag_brazier_lamp',
    'c8_war_purifying_brazier_array',
    // Market stalls, awning booths & street vendors (14)
    'c10_urb_striped_market_awning',
    'c10_urb_bamboo_shade_canopy',
    'c10_urb_slanted_veggie_stall',
    'c10_urb_bamboo_redfruit_stand',
    'c10_urb_clayjar_pickle_counter',
    'c10_urb_cloth_bolt_upright_rack',
    'c10_urb_salted_fish_drying_rack',
    'c8_str_dawn_veggie_stalls',
    'c8_str_used_book_curio_stall',
    'c8_str_pottery_wicker_stall',
    'c8_str_flatbread_soup_stall',
    'c8_str_cobbler_tinker_rig',
    'c10_rdw_peddler_awning_pack_stall',
    'c8_fest_spring_tea_tasting_stall',
    // Crates, barrels, grain sacks, cargo piles & urban clutter (12)
    'c10_urb_oak_ale_cask_stack',
    'c10_urb_roped_cargo_crate_pile',
    'c10_urb_burlap_grain_pallet',
    'c10_urb_vented_bread_hamper',
    'c10_urb_ironband_street_bin',
    'c10_urb_tinbucket_yoke_set',
    'c10_urb_cobbler_repair_kitbox',
    'c10_urb_leaning_wall_ladder',
    'c8_str_backalley_crate_pile',
    'c8_str_firewood_stack_corner',
    'c8_war_ordnance_crate_stack',
    'pi_item_ale_cask',
    // Merchant carts, handcarts & supply wagons (8)
    'c10_urb_twowheel_plank_handcart',
    'c9_exh_caravan_sample_wagon',
    'c9_exh_charcoal_chestnut_cart',
    'c11_veh_dwarven_armored_orecart',
    'c11_veh_birch_carved_outing_cart',
    'c11_veh_single_axle_mail_gig',
    'c10_cst_burlap_salt_barrow',
    'c11_trp_expedition_two_wheel_cart',
    // Stone benches, tavern tables, chairs & plaza seating (9)
    'c10_urb_stoneslab_alley_bench',
    'c9_exh_wrought_seaview_bench',
    'c9_exh_parasol_cafe_table_set',
    'c10_rdw_shaded_traveler_bench',
    'c6_home_patio_tea_table',
    'c6_home_rattan_rocking_chair',
    'c3_it_furn_ironbound_pine_feast_bench_table',
    'c8_fest_autumn_tasting_banquet_table',
    'c10_urb_bootblack_footrest',
    // Dry plaza wells, water basins, rain gutters & storm drains (8)
    'c10_urb_windlass_street_well',
    'c10_urb_octagonal_water_basin',
    'c10_urb_rainwater_copper_vat',
    'c10_urb_irongrate_storm_drain',
    'c9_exh_stone_dove_water_basin',
    'c8_str_barrel_rain_gutter',
    'c10_rdw_roadside_horse_trough',
    'c10_frm_castiron_lever_pump_well',
    // Shop signposts, bounty boards, guild steles & civic monuments (10)
    'c10_urb_stepped_cap_notice_pillar',
    'c9_exh_wrought_shop_signpost',
    'c9_exh_tavern_tankard_signrack',
    'c9_exh_grand_guild_bounty_board',
    'c9_exh_party_recruit_board',
    'c9_exh_four_realms_rate_board',
    'c9_exh_carrier_dove_post_pillar',
    'c8_str_guild_crest_pillar',
    'c8_str_sundial_shadow_altar',
    'c10_rdw_fourway_wood_signpost',
    // Planters, flowerboxes, heraldic banners & garden arches (10)
    'c10_urb_claypot_geranium_box',
    'c10_urb_stone_step_planter_pair',
    'c10_urb_wicker_flower_basket',
    'c10_urb_archway_bunting_banner',
    'c9_exh_stepped_bloom_planter',
    'c9_exh_vine_trellis_photo_arch',
    'c8_str_wallbase_planter_steps',
    'c6_home_herb_wood_planter',
    'c5_furn_heraldic_tapestry_polearm_rack',
    'c8_fest_spring_flower_basket_stall',
    // Harbor moorings, bollards, hoists, forge clutter, weapon racks & barricades (15)
    'c9_exh_quay_bronze_bollard',
    'c9_exh_dockside_jib_hoist',
    'c9_exh_brass_harbor_spyglass',
    'c10_urb_alley_hitching_bollard',
    'c6_home_mooring_wood_post',
    'pi_item_rope_coil',
    'c10_urb_nightwatch_brass_gong',
    'c10_frm_stonepost_hitching_rail',
    'c10_frm_crossed_log_corral_fence',
    'c11_mch_twin_gear_bellows_forge',
    'c4_it_furn_halberd_shield_armory_stand',
    'c10_cst_bamboo_crabpot_stack',
    'c6_home_net_drying_rack',
    'c6_homeland_harbor_bronze_anchor_stele',
    'c4_ms_furn_heraldic_lance_armor_rack',
  ]),
  wilds_and_city_flora: Object.freeze([
    // Temperate, seasonal, highland & oasis sculpted trees (24)
    'c1_flora_summer_canopy_white_oak',
    'c10_bir_tiered_canopy_ancient_oak',
    'c5_flr_autumn_crimson_maple_tree',
    'c10_bir_golden_autumn_sugar_maple',
    'c10_bir_crimson_five_lobe_maple',
    'c5_flr_spring_blossom_cherry_tree',
    'c10_bir_fruited_wild_cherry_tree',
    'c7_life_early_sweet_cherry_tree',
    'c5_flr_golden_ginkgo_fan_canopy',
    'c1_flora_winter_snowladen_larch',
    'c5_flr_winter_rime_snow_spruce',
    'c10_bir_buttress_giant_whitebirch',
    'c10_bir_twin_trunk_silverbirch',
    'c10_bir_waterside_weeping_willow',
    'c10_bir_mossy_old_beech_tree',
    'c10_bir_towering_silver_poplar',
    'c10_bir_vine_draped_ancient_elm',
    'c6_home_red_apple_tree',
    'c10_dsv_twisted_golden_poplar',
    'c10_dsv_fruiting_date_palm_clump',
    'c10_alp_cliff_welcome_pine',
    'c10_alp_twin_trunk_black_pine',
    'c10_alp_snowcap_ironthorn_cypress',
    'c10_alp_heavy_snow_tower_fir',
    // Shrubs, bushes, hedges, ferns, reeds & flowerbeds (8)
    'c1_flora_dawn_briar_rose_bush',
    'c10_bir_hydrangea_bloom_shrub',
    'c10_bir_wild_briar_rose_hedge',
    'c10_bir_hazelnut_broadleaf_shrub',
    'c10_bir_broadleaf_wood_fern_clump',
    'c10_bir_clover_wildflower_sward',
    'c10_bir_bluebell_meadow_tuft',
    'c5_flr_streamside_cattail_reed_bed',
  ]),
  maritime_vessels: Object.freeze([
    'c4_gh_vessel_gilded_merchant_brigantine',
    'c2_sea_vessel_morningstar_royal_square_brig',
    'c2_sea_vessel_greyharbor_lateen_caravel',
    'c2_sea_vessel_river_twin_oar_skiff',
    'c11_veh_canopied_blackawn_ferry',
    'c11_veh_inland_flatbottom_grainbarge',
    'c11_veh_oceangoing_threemast_galleon',
    'c3_gh_vessel_spice_clipper_schooner',
  ]),
  first_person_weapons_and_tools: Object.freeze([
    // Hotbar slot 3: Water mage staffs (primary + crystal alternate)
    'c9_wpn_tidalshell_nautilus_staff',
    'c9_wpn_azurecluster_geode_staff',
    // Hotbar slot 4: Fire / ember staffs (primary + arcane solar alternate)
    'c6_mhg_wep_magmacore_staff',
    'c9_wpn_astrolabe_brasshoop_staff',
    // Hotbar slot 5: Mining pickaxes (primary + prospector alternate)
    'c2_wep_tool_mithril_tip_mining_pickaxe',
    'c5_wt_tool_prospector_compass_geode_pick',
    // Hotbar slot 6: Traveler rations, hearth bread & pie
    'c6_feast_wheat_ear_round_boule',
    'c11_snk_honey_oat_trailcake',
    'c6_feast_cinnamon_apple_lattice_pie',
    // Hotbar slot 8: Rolled explorer chart & parchment map scroll
    'c11_col_parchment_map_scrollcase',
    'pi_item_parchment_sheet',
    // Extra signature held weapons (sword, greataxe, tower shield, longbow, warhammer)
    'c2_wep_morningstar_fluted_longsword',
    'c3_ca_wep_mithril_inlaid_greataxe',
    'c9_wpn_holycrest_gilt_towershield',
    'c2_wep_emeraldbough_heartwood_longbow',
    'c2_wep_copperanvil_runic_warhammer',
  ]),
  scenic_rocks_cliffs_and_ruins: Object.freeze([
    // Sculpted boulders & rock hollows (2)
    'c10_alp_red_moss_boulder_pile',
    'c8_lnd_boulder_windbreak_hollow',
    // Cliff formations, basalt columns & stratified outcrops (3)
    'c1_biome_morningstar_chalk_escarpment',
    'c8_lnd_basalt_pillar_cluster',
    'c10_alp_wind_eroded_shale_outcrop',
    // Coastal sea arch & natural windcarved stone arch (2)
    'c1_biome_greyharbor_tidal_coral_arch',
    'c8_lnd_windcarved_natural_arch',
    // Mossy ruins, ancient monolith altar & dry-stone field wall (3)
    'c10_run_broken_pillar_colonnade',
    'c10_run_mossy_sacred_altar',
    'c5_bio_dry_stone_lichen_field_wall',
    // Waterfall cliff gorge & mossy cairn wayshrine (2)
    'c8_lnd_twin_falls_echo_pool',
    'c5_bio_roadside_moss_cairn_wayshrine',
    // Sluice gate, aqueduct masonry & broken stone bridge (4)
    'c7_dw_clockwork_sluice_floodgate',
    'c10_run_ancient_aqueduct_pier',
    'c1_biome_clockwork_ruststone_aqueduct_gorge',
    'c8_lnd_broken_bridge_ford',
  ]),
});

export const SEED_WORLD_HOTBAR_SLOTS = Object.freeze({
  1: 'c9_wpn_dawn_giltridge_longsword',
  2: 'pi_item_wooden_bucket',
  3: 'c9_wpn_tidalshell_nautilus_staff',
  4: 'c6_mhg_wep_magmacore_staff',
  5: 'c2_wep_tool_mithril_tip_mining_pickaxe',
  6: 'c6_feast_wheat_ear_round_boule',
  7: 'pi_item_lantern_small',
  8: 'c11_col_parchment_map_scrollcase',
});

export const HERO_AVATAR_EXEMPLARS_DIR = path.join(
  REPO_ROOT,
  'src',
  'content',
  'packs',
  'fauna',
  'hero_avatar_exemplars',
);

export const SEED_WORLD_OPTIONAL_GROUPS = Object.freeze({
  first_person_arms: Object.freeze([
    'fp_first_person_arms_hands',
  ]),
});

export function listSeedWorldBundleSpecs() {
  const specs = [];
  const seen = new Set();
  for (const [group, ids] of Object.entries(SEED_WORLD_GROUPS)) {
    for (const entryId of ids) {
      if (seen.has(entryId)) {
        throw new Error(`Duplicate entryId "${entryId}" in SEED_WORLD_GROUPS`);
      }
      seen.add(entryId);
      specs.push({
        entryId,
        sampleGroup: group,
        variant: 'v1',
      });
    }
  }
  return specs;
}

export function listSeedWorldOptionalSpecs() {
  const required = new Set(listSeedWorldBundleSpecs().map((s) => s.entryId));
  const specs = [];
  const seen = new Set();
  for (const [group, ids] of Object.entries(SEED_WORLD_OPTIONAL_GROUPS)) {
    for (const entryId of ids) {
      if (seen.has(entryId) || required.has(entryId)) {
        throw new Error(`Duplicate entryId "${entryId}" in SEED_WORLD_OPTIONAL_GROUPS`);
      }
      seen.add(entryId);
      specs.push({
        entryId,
        sampleGroup: group,
        variant: 'v1',
        optional: true,
      });
    }
  }
  return specs;
}

export function resolveStandaloneHeroExemplarTarget(entryId, heroExemplarsDir = HERO_AVATAR_EXEMPLARS_DIR) {
  if (typeof entryId !== 'string' || !/^[a-z0-9_]+$/i.test(entryId)) {
    return null;
  }
  const absPath = path.resolve(heroExemplarsDir, `${entryId}.js`);
  try {
    if (!fs.existsSync(absPath) || !fs.statSync(absPath).isFile()) {
      return null;
    }
  } catch {
    return null;
  }
  return {
    entryId,
    packId: 'pack_hero_avatar_exemplars',
    standaloneModulePath: absPath,
    nameZh: entryId,
    category: 'prop',
  };
}

export const SEED_WORLD_BUNDLE = Object.freeze(listSeedWorldBundleSpecs());

function deriveResPrefix(outDir, explicitPrefix = null) {
  if (explicitPrefix) {
    return String(explicitPrefix).replace(/\/+$/, '');
  }
  const godotRoot = path.resolve(REPO_ROOT, 'godot');
  const absOut = path.resolve(outDir);
  const rel = path.relative(godotRoot, absOut);
  if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) {
    return `res://${rel.split(path.sep).join('/')}`;
  }
  return 'res://assets/catalog';
}

function formatManifestBounds(metaBounds) {
  if (!metaBounds || typeof metaBounds !== 'object') {
    return { min: [0, 0, 0], max: [0, 0, 0], size: [0, 0, 0] };
  }
  const minRaw = metaBounds.min;
  const maxRaw = metaBounds.max;
  const min = Array.isArray(minRaw)
    ? [Number(minRaw[0]) || 0, Number(minRaw[1]) || 0, Number(minRaw[2]) || 0]
    : [Number(minRaw?.x) || 0, Number(minRaw?.y) || 0, Number(minRaw?.z) || 0];
  const max = Array.isArray(maxRaw)
    ? [Number(maxRaw[0]) || 0, Number(maxRaw[1]) || 0, Number(maxRaw[2]) || 0]
    : [Number(maxRaw?.x) || 0, Number(maxRaw?.y) || 0, Number(maxRaw?.z) || 0];
  const round4 = (n) => Math.round(n * 10000) / 10000;
  return {
    min: [round4(min[0]), round4(min[1]), round4(min[2])],
    max: [round4(max[0]), round4(max[1]), round4(max[2])],
    size: [round4(max[0] - min[0]), round4(max[1] - min[1]), round4(max[2] - min[2])],
  };
}

export function buildCatalogManifestEntry(meta, resPrefix, outDir) {
  const id = meta.entryId;
  const cvoxDiskPath = path.join(outDir, `${id}.cvox`);
  const hasCvox = Boolean(meta.stats?.cvoxWritten) && fs.existsSync(cvoxDiskPath);
  return {
    id,
    name: meta.nameZh || meta.name || id,
    packId: meta.packId || 'unknown',
    category: meta.category || 'unknown',
    styleVariant: meta.styleVariant || 'single',
    glbPath: `${resPrefix}/${id}.glb`,
    metaPath: `${resPrefix}/${id}.meta.json`,
    cvoxPath: hasCvox ? `${resPrefix}/${id}.cvox` : null,
    bounds: formatManifestBounds(meta.bounds),
    voxelSizeMeters: Number(meta.voxelSizeMeters ?? meta.stats?.voxelSizeMeters ?? 0.0625),
    hasFluidContainers: Array.isArray(meta.fluidContainers) && meta.fluidContainers.length > 0,
    hasHydroRotors: Array.isArray(meta.hydroRotors) && meta.hydroRotors.length > 0,
    hasEyeSockets: Array.isArray(meta.eyeSockets) && meta.eyeSockets.length > 0,
    hasRoomKit: Boolean(meta.roomKit),
    hasKineticParts: Array.isArray(meta.kineticParts) && meta.kineticParts.length > 0,
    hasAtomicSpec: Boolean(meta.atomicSpec),
  };
}

function ensureFullThreeShim() {
  registerThreeShim();
  ensureCatalogLoaderHook();
}

function asciiCompare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function normalizeBakeCacheStore(raw) {
  if (!raw || typeof raw !== 'object') {
    return { schemaVersion: 1, bakerVersion: BAKER_VERSION, entries: {} };
  }
  if (raw.entries && typeof raw.entries === 'object' && !Array.isArray(raw.entries)) {
    return {
      schemaVersion: 1,
      bakerVersion: BAKER_VERSION,
      entries: { ...raw.entries },
      discoveredCatalog: raw.bakerVersion === BAKER_VERSION ? raw.discoveredCatalog : undefined,
    };
  }
  // Upgrade legacy flat map (.bake-cache-index.json)
  return {
    schemaVersion: 1,
    bakerVersion: BAKER_VERSION,
    entries: { ...raw },
  };
}

function loadBakeCacheStore(outDir, force = false) {
  if (force) {
    return { schemaVersion: 1, bakerVersion: BAKER_VERSION, entries: {} };
  }
  const primaryPath = path.join(outDir, DEFAULT_BAKE_CACHE_FILENAME);
  if (fs.existsSync(primaryPath)) {
    try {
      return normalizeBakeCacheStore(JSON.parse(fs.readFileSync(primaryPath, 'utf8')));
    } catch {
      return { schemaVersion: 1, bakerVersion: BAKER_VERSION, entries: {} };
    }
  }
  const legacyPath = path.join(outDir, LEGACY_BAKE_CACHE_FILENAME);
  if (fs.existsSync(legacyPath)) {
    try {
      return normalizeBakeCacheStore(JSON.parse(fs.readFileSync(legacyPath, 'utf8')));
    } catch {
      return { schemaVersion: 1, bakerVersion: BAKER_VERSION, entries: {} };
    }
  }
  return { schemaVersion: 1, bakerVersion: BAKER_VERSION, entries: {} };
}

export function writeJsonAtomic(targetPath, obj) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

function statFileSafe(absPath) {
  try {
    const st = fs.statSync(absPath);
    return { absPath, mtimeMs: st.mtimeMs, size: st.size };
  } catch {
    return null;
  }
}

function computeFileSha256Cached(absPath, memoMap) {
  if (!absPath) return null;
  if (memoMap.has(absPath)) return memoMap.get(absPath);
  try {
    const digest = crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
    memoMap.set(absPath, digest);
    return digest;
  } catch {
    memoMap.set(absPath, null);
    return null;
  }
}

function buildPackSourceStatMap() {
  const manifestPath = path.join(REPO_ROOT, 'src', 'content', 'packs', 'manifest.json');
  const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const byPackId = new Map();
  for (const p of raw.packs || []) {
    if (p.enabled === false) continue;
    const absPath = path.resolve(REPO_ROOT, 'src', 'content', 'packs', p.modulePath);
    let mtimeMs = 0;
    let size = 0;
    try {
      const st = fs.statSync(absPath);
      mtimeMs = st.mtimeMs;
      size = st.size;
    } catch {
      // Leave 0 so cache misses cleanly
    }
    byPackId.set(p.packId, { absPath, mtimeMs, size });
  }
  return byPackId;
}

function normalizeCategoriesOption(rawCategories) {
  if (!rawCategories) return null;
  const list = Array.isArray(rawCategories)
    ? rawCategories
    : String(rawCategories).split(',');
  const cleaned = [...new Set(list.map((c) => String(c || '').trim().toLowerCase()).filter(Boolean))];
  if (cleaned.length === 0) return null;
  const validSet = new Set(REQUIRED_CATEGORIES);
  const invalid = cleaned.filter((c) => !validSet.has(c));
  if (invalid.length > 0) {
    throw new Error(
      `Unknown --categories value(s): ${invalid.join(', ')} (valid: ${REQUIRED_CATEGORIES.join(', ')})`
    );
  }
  cleaned.sort(asciiCompare);
  return cleaned;
}

function normalizeChunkSize(rawChunkSize) {
  if (rawChunkSize === undefined || rawChunkSize === null) {
    return DEFAULT_BAKE_CHUNK_SIZE;
  }
  const n = Number(rawChunkSize);
  if (!Number.isInteger(n) || n < 1) {
    throw new Error(`Invalid --chunk-size "${rawChunkSize}" (expected positive integer)`);
  }
  return n;
}

function tryLoadFastTargetsFromRegistry(catSet, limit) {
  try {
    if (!fs.existsSync(DEFAULT_REGISTRY_PATH)) return null;
    const regStat = fs.statSync(DEFAULT_REGISTRY_PATH);
    const manifestPath = path.join(REPO_ROOT, 'src', 'content', 'packs', 'manifest.json');
    const manifestStat = fs.statSync(manifestPath);
    if (manifestStat.mtimeMs > regStat.mtimeMs) return null;

    const manifestRaw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const enabledPacks = (manifestRaw.packs || []).filter((p) => p.enabled !== false);
    for (const p of enabledPacks) {
      const absPack = path.resolve(REPO_ROOT, 'src', 'content', 'packs', p.modulePath);
      const st = statFileSafe(absPack);
      if (!st || st.mtimeMs > regStat.mtimeMs) {
        return null;
      }
    }

    const parsed = JSON.parse(fs.readFileSync(DEFAULT_REGISTRY_PATH, 'utf8'));
    if (!parsed || !Array.isArray(parsed.entries) || parsed.packCount !== enabledPacks.length) {
      return null;
    }

    const targets = [];
    for (const e of parsed.entries) {
      if (!e || typeof e.id !== 'string') continue;
      const category = String(e.category || 'unknown').trim().toLowerCase();
      if (catSet && !catSet.has(category)) continue;
      targets.push({
        entryId: e.id,
        packId: String(e.packId || ''),
        nameZh: e.id,
        category,
      });
      if (limit && limit > 0 && targets.length >= limit) break;
    }
    return targets;
  } catch {
    return null;
  }
}

function catalogDiscoveryFingerprint() {
  try {
    // Packs load descriptors and sidecars transitively, so stamping only their index files misses edits.
    const files = ['src', 'data', 'scripts/export'].flatMap((folder) =>
      fs.readdirSync(path.join(REPO_ROOT, folder), { recursive: true, withFileTypes: true })
        .filter((entry) => !entry.isDirectory())
        .map((entry) => path.join(entry.parentPath ?? entry.path, entry.name))
    );
    files.push(path.join(REPO_ROOT, 'package.json'), path.join(REPO_ROOT, 'scripts/engineering/lib/asset-catalog.mjs'));
    const digest = crypto.createHash('sha256').update(REPO_ROOT).update(process.versions.node);
    for (const file of files.sort(asciiCompare)) {
      const { mtimeMs, ctimeMs, size, ino } = fs.statSync(file);
      digest.update(JSON.stringify([file, mtimeMs, ctimeMs, size, ino]));
    }
    return digest.digest('hex');
  } catch {
    return null;
  }
}

function selectCatalogTargets(targets, catSet, limit) {
  const selected = catSet ? targets.filter((target) => catSet.has(target.category)) : targets;
  return limit && limit > 0 ? selected.slice(0, limit) : selected;
}

/**
 * Loads ALL live catalog targets via `loadAssetCatalog()`, handling `mod.pack?.entries`
 * before `mod.entries`, deterministically sorted by `entryId`, with optional category/limit filters.
 * Uses the up-to-date compact registry, or remembers live discovery in the output cache
 * so a stale registry does not require importing the catalog on every resume.
 */
export async function discoverFullCatalogTargets({ categories = null, limit = null, cacheStore = null } = {}) {
  const catList = normalizeCategoriesOption(categories);
  const catSet = catList ? new Set(catList) : null;

  const fastTargets = tryLoadFastTargetsFromRegistry(catSet, limit);
  if (fastTargets) {
    return fastTargets;
  }

  const fingerprint = cacheStore ? catalogDiscoveryFingerprint() : null;
  const cached = cacheStore?.discoveredCatalog;
  if (fingerprint && cached?.fingerprint === fingerprint && Array.isArray(cached.targets)) {
    return selectCatalogTargets(cached.targets, catSet, limit);
  }

  ensureFullThreeShim();
  const { loadAssetCatalog } = await import('../engineering/lib/asset-catalog.mjs');
  const { descriptors } = await loadAssetCatalog();

  const seen = new Set();
  const targets = [];

  for (const rawDesc of descriptors) {
    const desc = rawDesc?.pack ?? rawDesc;
    const packId = String(desc?.packId || '');
    const packDomain = String(desc?.domain || '');
    const entries = extractPackEntries(rawDesc);

    for (const e of entries) {
      if (!e || typeof e.id !== 'string' || !e.id.trim()) continue;
      if (typeof e.buildVisual !== 'function') continue;
      if (seen.has(e.id)) continue;
      const category = String(e.category || packDomain || 'unknown').trim().toLowerCase();
      seen.add(e.id);
      targets.push({
        entryId: e.id,
        packId,
        nameZh: e.name || e.id,
        category,
      });
    }
  }

  targets.sort((a, b) => asciiCompare(a.entryId, b.entryId));
  if (fingerprint) cacheStore.discoveredCatalog = { fingerprint, targets };
  return selectCatalogTargets(targets, catSet, limit);
}

function isTargetCacheHit({
  id,
  cached,
  packStat,
  packHashMemo,
  variant,
  meshMode,
  skipCvox,
  maxCvoxBytes,
  maxGlbBytes,
  glbPath,
  metaPath,
}) {
  if (!cached || !packStat) return { hit: false, meta: null };
  if (
    cached.absPath !== packStat.absPath ||
    cached.requestedVariant !== variant ||
    cached.meshMode !== meshMode ||
    cached.skipCvox !== skipCvox ||
    cached.maxCvoxBytes !== maxCvoxBytes ||
    cached.maxGlbBytes !== maxGlbBytes ||
    cached.sidecarRevision !== EXPORT_SIDECAR_REVISION
  ) {
    return { hit: false, meta: null };
  }
  if (!fs.existsSync(glbPath) || !fs.existsSync(metaPath)) {
    return { hit: false, meta: null };
  }

  const statMatched = cached.mtimeMs === packStat.mtimeMs && cached.size === packStat.size;
  if (!statMatched) {
    if (!cached.packContentHash) {
      return { hit: false, meta: null };
    }
    const currentHash = computeFileSha256Cached(packStat.absPath, packHashMemo);
    if (!currentHash || currentHash !== cached.packContentHash) {
      return { hit: false, meta: null };
    }
  }

  try {
    const diskMeta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    if (
      diskMeta &&
      diskMeta.entryId === id &&
      diskMeta.sidecarRevision === EXPORT_SIDECAR_REVISION
    ) {
      return { hit: true, meta: diskMeta };
    }
  } catch {
    // Fall through to re-bake on corrupt meta
  }
  return { hit: false, meta: null };
}

function writeCatalogManifestAndCacheAtomic({
  outDir,
  bundleName,
  manifestEntries,
  cacheStore,
}) {
  const sortedEntries = {};
  for (const key of Object.keys(manifestEntries).sort(asciiCompare)) {
    sortedEntries[key] = manifestEntries[key];
  }
  const catalogManifest = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    bundle: bundleName,
    totalAssets: Object.keys(sortedEntries).length,
    entries: sortedEntries,
  };
  const catalogManifestPath = path.join(outDir, 'catalog_manifest.json');
  const cachePath = path.join(outDir, DEFAULT_BAKE_CACHE_FILENAME);
  writeJsonAtomic(catalogManifestPath, catalogManifest);
  writeJsonAtomic(cachePath, {
    schemaVersion: 1,
    bakerVersion: BAKER_VERSION,
    discoveredCatalog: cacheStore.discoveredCatalog,
    entries: Object.fromEntries(
      Object.keys(cacheStore.entries)
        .sort(asciiCompare)
        .map((k) => [k, cacheStore.entries[k]])
    ),
  });
  return { catalogManifestPath, catalogManifest, cachePath };
}

function loadExistingManifestEntries(outDir) {
  const manifestEntries = {};
  const existingManifestPath = path.join(outDir, 'catalog_manifest.json');
  if (fs.existsSync(existingManifestPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(existingManifestPath, 'utf8'));
      if (prev?.entries && typeof prev.entries === 'object') {
        Object.assign(manifestEntries, prev.entries);
      }
    } catch {
      // Ignore corrupt prior manifest
    }
  }
  return manifestEntries;
}

function runChunkChildProcess(chunkIds, options) {
  const childArgs = [
    `--max-old-space-size=${CHUNK_WORKER_MAX_OLD_SPACE_MB}`,
    __filename,
    '--_chunk-worker',
    '--ids',
    chunkIds.join(','),
    '--out',
    options.outDir,
    '--variant',
    options.variant,
    '--mesh-mode',
    options.meshMode,
    '--max-cvox-bytes',
    String(options.maxCvoxBytes),
    '--max-glb-bytes',
    String(options.maxGlbBytes),
    '--merge',
  ];
  if (options.skipCvox) childArgs.push('--skip-cvox');
  if (options.force) childArgs.push('--force');
  if (options.resume) childArgs.push('--resume');
  if (options.quiet) childArgs.push('--quiet');
  if (options.continueOnError) childArgs.push('--continue-on-error');
  if (options.resPrefix) {
    childArgs.push('--res-prefix', options.resPrefix);
  }

  const proc = spawnSync(process.execPath, childArgs, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', options.quiet ? 'pipe' : 'inherit'],
  });
  if (proc.error) {
    throw proc.error;
  }
  if (proc.status !== 0) {
    const detail = (proc.stderr || proc.stdout || '').trim().slice(-600);
    throw new Error(`Chunk worker exited with code ${proc.status}: ${detail}`);
  }
  const stdout = String(proc.stdout || '').trim();
  const lastBrace = stdout.indexOf('{');
  if (lastBrace === -1) {
    throw new Error(`Chunk worker produced invalid JSON output: ${stdout.slice(0, 200)}`);
  }
  return JSON.parse(stdout.slice(lastBrace));
}

/**
 * Real catalog baker bridging `src/content/packs/manifest.json` via `export-assets.mjs`
 * into `<outDir>/*.{glb,meta.json,cvox}` + atomic `<outDir>/catalog_manifest.json`
 * and content-hash incremental `<outDir>/.bake_cache.json`.
 */
export async function bakeCatalogBundle(options = {}) {
  const startedAt = Date.now();
  ensureFullThreeShim();

  const outDir = path.resolve(options.outDir || DEFAULT_CATALOG_OUT_DIR);
  const categories = normalizeCategoriesOption(options.categories || null);
  const chunkSize = normalizeChunkSize(options.chunkSize);
  const bakeAll = Boolean(options.bakeAll || options.all);
  const resume = Boolean(options.resume);
  const isChunkWorker = Boolean(options._chunkWorker);
  const continueOnError = Boolean(options.continueOnError);

  const bundleName =
    options.bundle ||
    (bakeAll
      ? categories
        ? `all:${categories.join(',')}`
        : 'all'
      : categories
        ? `categories:${categories.join(',')}`
        : 'custom_ids');
  const variant = options.variant === 'v2' || options.variant === 'variantB' ? 'v2' : 'v1';
  const meshMode = options.meshMode === 'vertex' ? 'vertex' : 'atlas';
  const skipCvox = Boolean(options.skipCvox);
  const maxCvoxBytes = options.maxCvoxBytes ?? DEFAULT_CATALOG_MAX_CVOX_BYTES;
  const maxGlbBytes = options.maxGlbBytes ?? DEFAULT_CATALOG_MAX_GLB_BYTES;
  const force = Boolean(options.force);
  const dryRun = Boolean(options.dryRun);
  const mergeManifest = Boolean(options.mergeManifest || resume || (bakeAll && !force));
  const quiet = Boolean(options.quiet);
  const heroExemplarsDir = path.resolve(options.heroExemplarsDir || HERO_AVATAR_EXEMPLARS_DIR);
  const includeOptional = options.includeOptional !== false;
  const resPrefix = deriveResPrefix(outDir, options.resPrefix || null);
  const cacheStore = dryRun ? null : loadBakeCacheStore(outDir, force);

  if (!dryRun) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  let targetIds = null;
  let groupById = new Map();
  let optionalSpecs = [];
  let useFullCatalogDiscovery = false;

  if (options.bundle === 'seed_world') {
    const specs = listSeedWorldBundleSpecs();
    targetIds = specs.map((s) => s.entryId);
    for (const s of specs) groupById.set(s.entryId, s.sampleGroup);
    if (includeOptional) {
      optionalSpecs = listSeedWorldOptionalSpecs();
      for (const s of optionalSpecs) groupById.set(s.entryId, s.sampleGroup);
    }
  } else if (options.bundle === 'all' || bakeAll) {
    targetIds = null;
    useFullCatalogDiscovery = true;
  } else if (options.bundle && options.bundle !== 'custom_ids') {
    throw new Error(`Unknown catalog bundle "${options.bundle}" (supported: "seed_world", "all")`);
  } else if (Array.isArray(options.ids) && options.ids.length > 0) {
    targetIds = [...new Set(options.ids)];
  } else if (categories && categories.length > 0) {
    useFullCatalogDiscovery = true;
  } else {
    throw new Error('Specify --bundle seed_world, --bake-all, --all, --categories <csv>, or --ids id1,id2,...');
  }

  // Resolve real catalog targets (packId + entryId).
  let discovered;
  const standaloneById = new Map();
  if (useFullCatalogDiscovery) {
    discovered = await discoverFullCatalogTargets({
      categories,
      limit: options.limit ?? null,
      cacheStore,
    });
  } else {
    try {
      discovered = await discoverBatchTargets({
        ids: targetIds,
        limit: options.limit ?? null,
      });
    } catch (discoverErr) {
      if (!Array.isArray(targetIds) || options.bundle === 'seed_world') {
        throw discoverErr;
      }
      const allManifest = await discoverFullCatalogTargets();
      const manifestById = new Map(allManifest.map((t) => [t.entryId, t]));
      const resolvedList = [];
      const stillMissing = [];
      for (const id of targetIds) {
        if (manifestById.has(id)) {
          resolvedList.push(manifestById.get(id));
        } else {
          const standalone = resolveStandaloneHeroExemplarTarget(id, heroExemplarsDir);
          if (standalone) {
            standaloneById.set(id, standalone);
            resolvedList.push(standalone);
          } else {
            stillMissing.push(id);
          }
        }
      }
      if (stillMissing.length > 0) {
        throw new Error(`Unresolved catalog IDs (${stillMissing.length}): ${stillMissing.slice(0, 10).join(', ')}`);
      }
      discovered = options.limit ? resolvedList.slice(0, options.limit) : resolvedList;
    }
  }

  let targets = discovered.map((t) => {
    const standalone = standaloneById.get(t.entryId) || (t.standaloneModulePath ? t : null);
    return {
      entryId: t.entryId,
      packId: t.packId,
      ...(standalone ? { standaloneModulePath: standalone.standaloneModulePath } : {}),
      nameZh: t.nameZh,
      category: t.category,
      sampleGroup: groupById.get(t.entryId) || null,
      variant,
    };
  });

  if (categories && !useFullCatalogDiscovery) {
    const catSet = new Set(categories);
    targets = targets.filter((t) => catSet.has(String(t.category || '').toLowerCase()));
  }

  if (Array.isArray(targetIds) && !categories) {
    const foundSet = new Set(targets.map((t) => t.entryId));
    const missingIds = targetIds.filter((id) => !foundSet.has(id));
    if (missingIds.length > 0) {
      throw new Error(`Unresolved catalog IDs (${missingIds.length}): ${missingIds.slice(0, 10).join(', ')}`);
    }
  }

  // Resolve optional non-fatal seed_world groups (e.g. fp_first_person_arms_hands once landed,
  // either registered in pack_hero_avatar_exemplars/index.js or as a standalone module).
  const optionalResolvedIds = [];
  const optionalSkippedIds = [];
  if (optionalSpecs.length > 0 && (!options.limit || targets.length < options.limit)) {
    const existingIds = new Set(targets.map((t) => t.entryId));
    for (const optSpec of optionalSpecs) {
      if (options.limit && targets.length >= options.limit) break;
      if (existingIds.has(optSpec.entryId)) continue;
      let resolvedOpt = null;
      try {
        const hit = await discoverBatchTargets({ ids: [optSpec.entryId] });
        if (Array.isArray(hit) && hit.length > 0) {
          resolvedOpt = {
            entryId: hit[0].entryId,
            packId: hit[0].packId,
            nameZh: hit[0].nameZh,
            category: hit[0].category,
            sampleGroup: optSpec.sampleGroup,
            variant,
            optional: true,
          };
        }
      } catch {
        resolvedOpt = null;
      }
      if (!resolvedOpt) {
        const standalone = resolveStandaloneHeroExemplarTarget(optSpec.entryId, heroExemplarsDir);
        if (standalone) {
          resolvedOpt = {
            entryId: standalone.entryId,
            packId: standalone.packId,
            standaloneModulePath: standalone.standaloneModulePath,
            nameZh: standalone.nameZh,
            category: standalone.category,
            sampleGroup: optSpec.sampleGroup,
            variant,
            optional: true,
          };
        }
      }
      if (resolvedOpt) {
        targets.push(resolvedOpt);
        existingIds.add(optSpec.entryId);
        optionalResolvedIds.push(optSpec.entryId);
      } else {
        optionalSkippedIds.push(optSpec.entryId);
      }
    }
  }

  const totalChunks = targets.length > 0 ? Math.ceil(targets.length / chunkSize) : 0;

  if (dryRun) {
    const groupCounts = {};
    const categoryCountsRaw = {};
    for (const t of targets) {
      const g = t.sampleGroup || 'unassigned';
      groupCounts[g] = (groupCounts[g] || 0) + 1;
      categoryCountsRaw[t.category] = (categoryCountsRaw[t.category] || 0) + 1;
    }
    const sortedCats = Object.keys(categoryCountsRaw).sort(asciiCompare);
    const categoryCounts = {};
    for (const c of sortedCats) {
      categoryCounts[c] = categoryCountsRaw[c];
    }
    return {
      ok: true,
      dryRun: true,
      bundle: bundleName,
      outDir,
      totalAssets: targets.length,
      chunkSize,
      totalChunks,
      categories: sortedCats,
      groupCounts,
      categoryCounts,
      missingIds: [],
      optionalResolvedIds,
      optionalSkippedIds,
      failedCount: 0,
      elapsedMs: Date.now() - startedAt,
    };
  }

  const packStatMap = buildPackSourceStatMap();
  const packHashMemo = new Map();
  const cacheIndex = cacheStore.entries;
  const manifestEntries = mergeManifest ? loadExistingManifestEntries(outDir) : {};

  // Bounded child-process chunk orchestration for `--bake-all` (prevents V8 OOM across 2,801 assets)
  const shouldSpawnChunks =
    !isChunkWorker &&
    bakeAll &&
    options.spawnChunks !== false &&
    targets.length > chunkSize;

  if (shouldSpawnChunks) {
    let exportedCount = 0;
    let skippedCount = 0;
    let chunksExecuted = 0;
    const failed = [];
    const pendingTargets = [];

    // Fast millisecond pre-filter against `.bake_cache.json` so unchanged assets never spawn workers.
    for (const target of targets) {
      const id = target.entryId;
      const glbPath = path.join(outDir, `${id}.glb`);
      const metaPath = path.join(outDir, `${id}.meta.json`);
      const packStat = target.standaloneModulePath
        ? statFileSafe(target.standaloneModulePath)
        : (packStatMap.get(target.packId) || null);
      const hitRes = !force
        ? isTargetCacheHit({
            id,
            cached: cacheIndex[id] || null,
            packStat,
            packHashMemo,
            variant,
            meshMode,
            skipCvox,
            maxCvoxBytes,
            maxGlbBytes,
            glbPath,
            metaPath,
          })
        : { hit: false, meta: null };
      if (hitRes.hit && hitRes.meta) {
        skippedCount += 1;
        manifestEntries[id] = buildCatalogManifestEntry(hitRes.meta, resPrefix, outDir);
      } else {
        pendingTargets.push(target);
      }
    }

    if (pendingTargets.length === 0) {
      const { catalogManifestPath, catalogManifest } = writeCatalogManifestAndCacheAtomic({
        outDir,
        bundleName,
        manifestEntries,
        cacheStore,
      });
      let totalGlbBytes = 0;
      let totalCvoxBytes = 0;
      let totalMetaBytes = 0;
      for (const id of Object.keys(catalogManifest.entries)) {
        const gp = path.join(outDir, `${id}.glb`);
        const cp = path.join(outDir, `${id}.cvox`);
        const mp = path.join(outDir, `${id}.meta.json`);
        if (fs.existsSync(gp)) totalGlbBytes += fs.statSync(gp).size;
        if (fs.existsSync(cp)) totalCvoxBytes += fs.statSync(cp).size;
        if (fs.existsSync(mp)) totalMetaBytes += fs.statSync(mp).size;
      }
      const totalBytes = totalGlbBytes + totalCvoxBytes + totalMetaBytes + fs.statSync(catalogManifestPath).size;
      return {
        ok: true,
        bundle: bundleName,
        outDir,
        catalogManifestPath,
        cachePath: path.join(outDir, DEFAULT_BAKE_CACHE_FILENAME),
        chunkSize,
        totalChunks,
        chunksExecuted: 0,
        totalAssets: catalogManifest.totalAssets,
        exportedCount: 0,
        skippedCount,
        optionalResolvedIds,
        optionalSkippedIds,
        failedCount: 0,
        elapsedMs: Date.now() - startedAt,
        totalGlbBytes,
        totalCvoxBytes,
        totalMetaBytes,
        totalBytes,
        totalMB: +(totalBytes / (1024 * 1024)).toFixed(2),
        manifest: catalogManifest,
      };
    }

    // Flush skipped cached entries before spawning chunk workers so --merge preserves everything.
    if (skippedCount > 0 || mergeManifest) {
      writeCatalogManifestAndCacheAtomic({
        outDir,
        bundleName,
        manifestEntries,
        cacheStore,
      });
    }

    const pendingChunks = Math.ceil(pendingTargets.length / chunkSize);
    for (let c = 0; c < pendingChunks; c += 1) {
      const slice = pendingTargets.slice(c * chunkSize, (c + 1) * chunkSize);
      const chunkIds = slice.map((t) => t.entryId);
      if (!quiet) {
        console.error(
          `[bake-catalog] chunk ${c + 1}/${pendingChunks} (${chunkIds.length} assets, skipped_cached=${skippedCount})`
        );
      }
      const childSummary = runChunkChildProcess(chunkIds, {
        outDir,
        variant,
        meshMode,
        skipCvox,
        maxCvoxBytes,
        maxGlbBytes,
        force,
        resume: true,
        quiet,
        continueOnError,
        resPrefix: options.resPrefix || null,
      });
      chunksExecuted += 1;
      exportedCount += Number(childSummary.exportedCount || 0);
      skippedCount += Number(childSummary.skippedCount || 0);
      if (Array.isArray(childSummary.failed) && childSummary.failed.length > 0) {
        failed.push(...childSummary.failed);
      }
    }

    const finalEntries = loadExistingManifestEntries(outDir);
    const finalCache = loadBakeCacheStore(outDir, false);
    finalCache.discoveredCatalog ??= cacheStore.discoveredCatalog;
    const { catalogManifestPath, catalogManifest, cachePath } = writeCatalogManifestAndCacheAtomic({
      outDir,
      bundleName,
      manifestEntries: finalEntries,
      cacheStore: finalCache,
    });

    let totalGlbBytes = 0;
    let totalCvoxBytes = 0;
    let totalMetaBytes = 0;
    for (const id of Object.keys(catalogManifest.entries)) {
      const gp = path.join(outDir, `${id}.glb`);
      const cp = path.join(outDir, `${id}.cvox`);
      const mp = path.join(outDir, `${id}.meta.json`);
      if (fs.existsSync(gp)) totalGlbBytes += fs.statSync(gp).size;
      if (fs.existsSync(cp)) totalCvoxBytes += fs.statSync(cp).size;
      if (fs.existsSync(mp)) totalMetaBytes += fs.statSync(mp).size;
    }
    const elapsedMs = Date.now() - startedAt;
    const totalBytes = totalGlbBytes + totalCvoxBytes + totalMetaBytes + fs.statSync(catalogManifestPath).size;

    return {
      ok: failed.length === 0,
      bundle: bundleName,
      outDir,
      catalogManifestPath,
      cachePath,
      chunkSize,
      totalChunks,
      chunksExecuted,
      totalAssets: catalogManifest.totalAssets,
      exportedCount,
      skippedCount,
      optionalResolvedIds,
      optionalSkippedIds,
      failedCount: failed.length,
      ...(failed.length > 0 ? { failed } : {}),
      elapsedMs,
      totalGlbBytes,
      totalCvoxBytes,
      totalMetaBytes,
      totalBytes,
      totalMB: +(totalBytes / (1024 * 1024)).toFixed(2),
      manifest: catalogManifest,
    };
  }

  let exportedCount = 0;
  let skippedCount = 0;
  let totalGlbBytes = 0;
  let totalCvoxBytes = 0;
  let totalMetaBytes = 0;
  let chunksFlushed = 0;
  const failed = [];

  for (let i = 0; i < targets.length; i += 1) {
    const target = targets[i];
    const id = target.entryId;
    const glbPath = path.join(outDir, `${id}.glb`);
    const metaPath = path.join(outDir, `${id}.meta.json`);
    const cvoxPath = path.join(outDir, `${id}.cvox`);
    const packStat = target.standaloneModulePath
      ? statFileSafe(target.standaloneModulePath)
      : (packStatMap.get(target.packId) || null);
    const cached = cacheIndex[id] || null;

    // Fast SHA/mtime content-hash cache skip path (instant warm re-runs)
    let meta = null;
    let skipped = false;
    if (!force) {
      const hitRes = isTargetCacheHit({
        id,
        cached,
        packStat,
        packHashMemo,
        variant,
        meshMode,
        skipCvox,
        maxCvoxBytes,
        maxGlbBytes,
        glbPath,
        metaPath,
      });
      if (hitRes.hit && hitRes.meta) {
        meta = hitRes.meta;
        skipped = true;
        // Backfill packContentHash & refreshed stat when migrated from legacy cache or touch
        if (packStat) {
          cacheIndex[id] = {
            ...cached,
            packId: target.packId,
            mtimeMs: packStat.mtimeMs,
            size: packStat.size,
            packContentHash: cached.packContentHash || computeFileSha256Cached(packStat.absPath, packHashMemo),
          };
        }
      }
    }

    if (!meta) {
      try {
        let res = null;
        const exportTarget = target.standaloneModulePath
          ? { ...target, modulePath: target.standaloneModulePath }
          : target;
        try {
          res = await exportSingleAsset(exportTarget, {
            outDir,
            meshMode,
            variant,
            skipCvox,
            maxCvoxBytes,
            maxGlbBytes,
            resume: !force,
            quiet,
          });
        } catch (primaryErr) {
          const msg = String(primaryErr?.message || primaryErr);
          if (variant === 'v1' && /no VoxelCraftGrid captured/i.test(msg)) {
            if (!quiet) {
              console.error(`[bake-catalog] ${id}: v1 lacks VoxelCraftGrid capture; falling back to v2 styleVariant`);
            }
            res = await exportSingleAsset({ ...exportTarget, variant: 'v2' }, {
              outDir,
              meshMode,
              variant: 'v2',
              skipCvox,
              maxCvoxBytes,
              maxGlbBytes,
              resume: !force,
              quiet,
            });
          } else {
            throw primaryErr;
          }
        }
        meta = res.meta;
        skipped = Boolean(res.skipped);
        if (packStat) {
          cacheIndex[id] = {
            packId: target.packId,
            absPath: packStat.absPath,
            mtimeMs: packStat.mtimeMs,
            size: packStat.size,
            packContentHash: computeFileSha256Cached(packStat.absPath, packHashMemo),
            sourceDigest: meta.sourceDigest,
            requestedVariant: variant,
            styleVariant: meta.styleVariant,
            meshMode,
            skipCvox,
            maxCvoxBytes,
            maxGlbBytes,
            sidecarRevision: EXPORT_SIDECAR_REVISION,
            glbBytes: fs.existsSync(glbPath) ? fs.statSync(glbPath).size : 0,
            metaBytes: fs.existsSync(metaPath) ? fs.statSync(metaPath).size : 0,
          };
        }
      } catch (err) {
        failed.push({ id, packId: target.packId, error: err?.message || String(err) });
        if (!quiet) {
          console.error(`[bake-catalog] FAILED ${id}: ${err?.message || err}`);
        }
        continue;
      }
    }

    if (skipped) skippedCount += 1;
    else exportedCount += 1;

    if (fs.existsSync(glbPath)) totalGlbBytes += fs.statSync(glbPath).size;
    if (fs.existsSync(cvoxPath)) totalCvoxBytes += fs.statSync(cvoxPath).size;
    if (fs.existsSync(metaPath)) totalMetaBytes += fs.statSync(metaPath).size;

    manifestEntries[id] = buildCatalogManifestEntry(meta, resPrefix, outDir);

    // Atomic chunk checkpoint flush so interrupted runs leave a 100% usable catalog_manifest.json
    if ((i + 1) % chunkSize === 0 && i + 1 < targets.length) {
      writeCatalogManifestAndCacheAtomic({
        outDir,
        bundleName,
        manifestEntries,
        cacheStore,
      });
      chunksFlushed += 1;
    }

    if (!quiet && ((i + 1) % 20 === 0 || i + 1 === targets.length)) {
      console.error(
        `[bake-catalog] ${i + 1}/${targets.length} (exported=${exportedCount}, cached=${skippedCount}, failed=${failed.length})`
      );
    }
  }

  if (failed.length > 0 && !continueOnError) {
    // Still flush completed work atomically before throwing so --resume never loses progress!
    if (Object.keys(manifestEntries).length > 0) {
      writeCatalogManifestAndCacheAtomic({
        outDir,
        bundleName,
        manifestEntries,
        cacheStore,
      });
    }
    const sample = failed.slice(0, 5).map((f) => `${f.id}: ${f.error}`).join('; ');
    throw new Error(`Catalog bake failed for ${failed.length}/${targets.length} assets: ${sample}`);
  }

  const { catalogManifestPath, catalogManifest, cachePath } = writeCatalogManifestAndCacheAtomic({
    outDir,
    bundleName,
    manifestEntries,
    cacheStore,
  });
  chunksFlushed += 1;

  const elapsedMs = Date.now() - startedAt;
  const totalBytes = totalGlbBytes + totalCvoxBytes + totalMetaBytes + fs.statSync(catalogManifestPath).size;

  return {
    ok: failed.length === 0,
    bundle: bundleName,
    outDir,
    catalogManifestPath,
    cachePath,
    chunkSize,
    totalChunks,
    chunksExecuted: chunksFlushed,
    totalAssets: catalogManifest.totalAssets,
    exportedCount,
    skippedCount,
    optionalResolvedIds,
    optionalSkippedIds,
    failedCount: failed.length,
    ...(failed.length > 0 ? { failed } : {}),
    elapsedMs,
    totalGlbBytes,
    totalCvoxBytes,
    totalMetaBytes,
    totalBytes,
    totalMB: +(totalBytes / (1024 * 1024)).toFixed(2),
    manifest: catalogManifest,
  };
}

function parseBakerCliArgs(argv) {
  const args = {
    mode: null,
    bundle: null,
    all: false,
    bakeAll: false,
    categories: null,
    chunkSize: DEFAULT_BAKE_CHUNK_SIZE,
    resume: false,
    continueOnError: false,
    _chunkWorker: false,
    ids: null,
    out: DEFAULT_CATALOG_OUT_DIR,
    variant: 'v1',
    meshMode: 'atlas',
    skipCvox: false,
    maxCvoxBytes: DEFAULT_CATALOG_MAX_CVOX_BYTES,
    maxGlbBytes: DEFAULT_CATALOG_MAX_GLB_BYTES,
    resPrefix: null,
    force: false,
    dryRun: false,
    mergeManifest: false,
    limit: null,
    quiet: false,
    fixtureOut: DEFAULT_OUTPUT_PATH,
  };

  if (argv.length === 0) {
    args.mode = 'fixture';
    return args;
  }
  if (argv.length === 1 && !argv[0].startsWith('-')) {
    args.mode = 'fixture';
    args.fixtureOut = argv[0];
    return args;
  }

  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--fixture') {
      args.mode = 'fixture';
      if (argv[i + 1] && !argv[i + 1].startsWith('-')) {
        args.fixtureOut = argv[++i];
      }
    } else if (tok === '--bundle') {
      args.mode = 'catalog';
      args.bundle = argv[++i];
    } else if (tok === '--all') {
      args.mode = 'catalog';
      args.all = true;
    } else if (tok === '--bake-all') {
      args.mode = 'catalog';
      args.all = true;
      args.bakeAll = true;
    } else if (tok === '--categories' || tok === '--category') {
      args.mode = 'catalog';
      args.categories = String(argv[++i] || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (tok === '--chunk-size') {
      args.chunkSize = Number(argv[++i]);
    } else if (tok === '--resume') {
      args.resume = true;
    } else if (tok === '--continue-on-error') {
      args.continueOnError = true;
    } else if (tok === '--_chunk-worker') {
      args._chunkWorker = true;
    } else if (tok === '--ids' || tok === '--only') {
      args.mode = 'catalog';
      args.ids = String(argv[++i] || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (tok === '--out') {
      args.out = argv[++i];
    } else if (tok === '--variant') {
      const v = argv[++i];
      if (v !== 'v1' && v !== 'v2' && v !== 'primary' && v !== 'variantB') {
        throw new Error(`Invalid --variant "${v}" (expected "v1" or "v2")`);
      }
      args.variant = v === 'v2' || v === 'variantB' ? 'v2' : 'v1';
    } else if (tok === '--mesh-mode') {
      const m = argv[++i];
      if (m !== 'atlas' && m !== 'vertex') {
        throw new Error(`Invalid --mesh-mode "${m}" (expected "atlas" or "vertex")`);
      }
      args.meshMode = m;
    } else if (tok === '--skip-cvox') {
      args.skipCvox = true;
    } else if (tok === '--max-cvox-bytes') {
      args.maxCvoxBytes = Number(argv[++i]);
    } else if (tok === '--max-glb-bytes') {
      args.maxGlbBytes = Number(argv[++i]);
    } else if (tok === '--res-prefix') {
      args.resPrefix = argv[++i];
    } else if (tok === '--force' || tok === '--no-cache') {
      args.force = true;
    } else if (tok === '--dry-run') {
      args.dryRun = true;
    } else if (tok === '--merge') {
      args.mergeManifest = true;
    } else if (tok === '--limit') {
      args.limit = Number(argv[++i]);
    } else if (tok === '--quiet') {
      args.quiet = true;
    } else {
      throw new Error(`Unknown CLI flag: ${tok}`);
    }
  }

  if (!args.mode) {
    throw new Error('Specify --bundle seed_world, --bake-all, --all, --categories <csv>, --ids a,b,c, or --fixture');
  }
  return args;
}

async function runCli() {
  const args = parseBakerCliArgs(process.argv.slice(2));
  if (args.mode === 'fixture') {
    const payload = exportBakeFixture(args.fixtureOut);
    console.log(
      JSON.stringify({
        ok: true,
        output: args.fixtureOut,
        cases: payload.cases.length,
        sha256: payload.sha256,
      }),
    );
    return;
  }

  const summary = await bakeCatalogBundle({
    bundle: args.bundle,
    all: args.all,
    bakeAll: args.bakeAll,
    categories: args.categories,
    chunkSize: args.chunkSize,
    resume: args.resume,
    continueOnError: args.continueOnError,
    _chunkWorker: args._chunkWorker,
    ids: args.ids,
    outDir: args.out,
    variant: args.variant,
    meshMode: args.meshMode,
    skipCvox: args.skipCvox,
    maxCvoxBytes: args.maxCvoxBytes,
    maxGlbBytes: args.maxGlbBytes,
    resPrefix: args.resPrefix,
    force: args.force,
    dryRun: args.dryRun,
    mergeManifest: args.mergeManifest,
    limit: args.limit,
    quiet: args.quiet,
  });

  const { manifest: _omitManifest, ...printable } = summary;
  console.log(JSON.stringify(printable, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli().catch((err) => {
    console.error('[bake-catalog] Fatal:', err);
    process.exitCode = 1;
  });
}
