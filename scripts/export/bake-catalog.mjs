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
  exportSingleAsset,
} from './export-assets.mjs';
import { computeDropInPackSource } from '../build/pack-delivery.mjs';
import { isRetiredAssetId, resolveCanonicalAssetId } from '../../src/content/packs/AssetIdAliases.js';
import {
  buildFullCatalogRegistry,
  DEFAULT_REGISTRY_PATH,
  REQUIRED_CATEGORIES,
} from './build-full-catalog-registry.mjs';
import { artifactIntact, publishStagedAsset } from './world-bake/artifacts.mjs';
import { parseBatchSpec, sliceBatch } from './world-bake/batch.mjs';
import {
  DEFAULT_FAILED_MANIFEST_FILENAME,
  classifyBakeError,
  loadFailedManifest,
  reconcileFailedManifest,
} from './world-bake/failed-manifest.mjs';
import { loadHabitatProfiles, verifyHabitatAsset } from './world-bake/habitat-policy.mjs';
import {
  LANDFORM_CATALOG_PATH,
  MISSING_BUILD_ROUTE,
  QUALITY_BLOCKED_ROUTE,
  QUALITY_FINDINGS_PATH,
  UNCLASSIFIED_LANDFORM_ROUTE,
  WORLD_GLB_ROUTE,
  readLandformRecipes,
  readQualityFindings,
  readWorldTags,
  worldBakeRoute,
} from './world-bake/routes.mjs';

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
export { DEFAULT_FAILED_MANIFEST_FILENAME };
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

export function deriveResPrefix(outDir, explicitPrefix = null) {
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
    ...(meta.baseApronMeta ? { baseApronMeta: meta.baseApronMeta } : {}),
  };
}

function asciiCompare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function canonicalBakeId(id) {
  return isRetiredAssetId(id) ? resolveCanonicalAssetId(id) : id;
}

function readJson(filename, fallback) {
  if (!fs.existsSync(filename)) return fallback;
  return JSON.parse(fs.readFileSync(filename, 'utf8'));
}

function loadBakeCacheState(outDir) {
  try {
    const primaryPath = path.join(outDir, DEFAULT_BAKE_CACHE_FILENAME);
    const raw = readJson(primaryPath, null) ?? readJson(path.join(outDir, LEGACY_BAKE_CACHE_FILENAME), null);
    const entries = raw?.entries ?? raw;
    const registryVerification = raw?.registryVerification && typeof raw.registryVerification === 'object'
      ? raw.registryVerification
      : null;
    if (entries && typeof entries === 'object' && !Array.isArray(entries)) {
      return { entries: { ...entries }, registryVerification };
    }
  } catch {
    // A damaged cache is disposable. The on-disk manifest and artifacts remain installed.
  }
  return { entries: {}, registryVerification: null };
}

function loadBakeCacheStore(outDir) {
  return loadBakeCacheState(outDir).entries;
}

export function writeJsonAtomic(targetPath, obj) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.tmp.${process.pid}.${Date.now()}`;
  try {
    fs.writeFileSync(tmpPath, `${JSON.stringify(obj, null, 2)}\n`, 'utf8');
    fs.renameSync(tmpPath, targetPath);
  } finally {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
  }
}

function loadPackRecords() {
  const raw = readJson(path.join(REPO_ROOT, 'src/content/packs/manifest.json'), null);
  return new Map(raw.packs.filter(pack => pack.enabled !== false).map(pack => [pack.packId, pack]));
}

function normalizeCategoriesOption(rawCategories) {
  if (!rawCategories) return null;
  const list = Array.isArray(rawCategories) ? rawCategories : String(rawCategories).split(',');
  const cleaned = [...new Set(list.map(c => String(c || '').trim().toLowerCase()).filter(Boolean))];
  const invalid = cleaned.filter(category => !REQUIRED_CATEGORIES.includes(category));
  if (invalid.length > 0) {
    throw new Error(`Unknown --categories value(s): ${invalid.join(', ')} (valid: ${REQUIRED_CATEGORIES.join(', ')})`);
  }
  return cleaned.length > 0 ? cleaned.sort(asciiCompare) : null;
}

function positiveInteger(value, label, fallback) {
  if (value === undefined || value === null) return fallback;
  if (!Number.isSafeInteger(value) || value < 1) throw new Error(`Invalid ${label}: ${value}`);
  return value;
}

const WAVE_EXPANSION_CATALOG_PATH = path.join(
  REPO_ROOT,
  'godot',
  'data',
  'wave_expansion_biome_catalog_v1.json',
);

function loadExpansionScope() {
  const expansion = readJson(WAVE_EXPANSION_CATALOG_PATH, null);
  const packIds = new Set(
    expansion?.packs && typeof expansion.packs === 'object' && !Array.isArray(expansion.packs)
      ? Object.keys(expansion.packs)
      : [],
  );
  const assetIds = new Set(
    expansion?.assets && typeof expansion.assets === 'object' && !Array.isArray(expansion.assets)
      ? Object.keys(expansion.assets)
      : [],
  );
  return { packIds, assetIds };
}

function filterOutExpansionAssets(registry, expansionAssetIds) {
  if (!expansionAssetIds?.size || !Array.isArray(registry?.entries)) return registry;
  const entries = registry.entries.filter(row => !expansionAssetIds.has(row.id));
  if (entries.length === registry.entries.length) return registry;
  const packIds = new Set();
  const categoryCountsRaw = {};
  for (const entry of entries) {
    packIds.add(entry.packId);
    categoryCountsRaw[entry.category] = (categoryCountsRaw[entry.category] || 0) + 1;
  }
  const categories = Object.keys(categoryCountsRaw).sort(asciiCompare);
  const categoryCounts = {};
  for (const cat of categories) {
    categoryCounts[cat] = categoryCountsRaw[cat];
  }
  return {
    schemaVersion: registry.schemaVersion,
    packCount: packIds.size,
    totalEntries: entries.length,
    categoryCount: categories.length,
    categories,
    categoryCounts,
    contentSha256: sha256Hex(JSON.stringify(entries)),
    entries,
  };
}

async function buildBaselineCatalogRegistry(expansionScope = loadExpansionScope()) {
  const live = await buildFullCatalogRegistry();
  return filterOutExpansionAssets(live, expansionScope.assetIds);
}

function listRegistryImmediateSources(expansionScope = loadExpansionScope(), registryPackIds = null) {
  const expansionPackIds = expansionScope.packIds;
  return [
    path.join(REPO_ROOT, 'src/content/packs/manifest.json'),
    path.join(REPO_ROOT, 'data/asset_standards/asset_id_aliases.v1.json'),
    LANDFORM_CATALOG_PATH,
    QUALITY_FINDINGS_PATH,
    WAVE_EXPANSION_CATALOG_PATH,
    ...Array.from(loadPackRecords().values())
      .filter(pack => !expansionPackIds.has(pack.packId) || Boolean(registryPackIds?.has(pack.packId)))
      .map(pack => path.resolve(REPO_ROOT, 'src/content/packs', pack.modulePath)),
  ];
}

function computeRegistrySourcesDigest(files) {
  const hash = crypto.createHash('sha256');
  for (const file of files) {
    hash.update(file);
    hash.update('\0');
    const stat = fs.statSync(file, { throwIfNoEntry: false });
    if (stat?.isFile()) {
      hash.update(fs.readFileSync(file));
    } else {
      hash.update('<missing>');
    }
    hash.update('\0');
  }
  return hash.digest('hex');
}

function tryLoadRegistry(registryVerification = null, expansionScope = loadExpansionScope()) {
  const registryStat = fs.statSync(DEFAULT_REGISTRY_PATH, { throwIfNoEntry: false });
  if (!registryStat) return null;
  const registry = readJson(DEFAULT_REGISTRY_PATH, null);
  if (!registry ||
      registry.schemaVersion !== 1 ||
      !Array.isArray(registry.entries) ||
      registry.totalEntries !== registry.entries.length ||
      !registry.entries.every(row => row.worldBakeRoute) ||
      registry.contentSha256 !== sha256Hex(JSON.stringify(registry.entries))) {
    return null;
  }
  if (expansionScope.assetIds.size > 0 &&
      registry.entries.some(row => expansionScope.assetIds.has(row.id))) {
    return null;
  }
  const registryPackIds = new Set(registry.entries.map(row => row.packId));
  const immediateSources = listRegistryImmediateSources(expansionScope, registryPackIds);
  const mtimeFresh = !immediateSources.some(
    file => fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs > registryStat.mtimeMs,
  );
  if (mtimeFresh) return registry;
  if (registryVerification &&
      registryVerification.registrySha256 === registry.contentSha256 &&
      registryVerification.immediateSourcesDigest === computeRegistrySourcesDigest(immediateSources)) {
    return registry;
  }
  return null;
}

function makeBakeTargets(registry, recipes, tags, findings) {
  return registry.entries.map(entry => {
    const recipe = recipes.get(entry.id);
    const tag = tags.get(entry.id);
    const issues = findings.get(entry.id);
    return {
      entryId: entry.id,
      packId: entry.packId,
      category: entry.category,
      route: worldBakeRoute(entry, entry.worldBakeRoute, recipe, tag, issues),
      entry,
      recipe,
      tag,
      issues,
    };
  });
}

/** Discovers real world geometry from the complete descriptor and recipe catalog. */
export async function discoverFullCatalogTargets({ categories = null, limit = null, registry } = {}) {
  const categoryList = normalizeCategoriesOption(categories);
  const expansionScope = loadExpansionScope();
  const catalog = registry ?? tryLoadRegistry(null, expansionScope) ?? await buildBaselineCatalogRegistry(expansionScope);
  const targets = makeBakeTargets(catalog, readLandformRecipes(), new Map(), readQualityFindings());
  return targets.filter(target => target.route === WORLD_GLB_ROUTE &&
    (!categoryList || categoryList.includes(target.category))).slice(0, limit ?? targets.length);
}

function packSourceDigests() {
  const records = loadPackRecords();
  const fileCache = new Map();
  const packDigests = new Map();
  const getDigest = record => computeDropInPackSource(REPO_ROOT, record, fileCache).digest;
  const exporter = getDigest({
    packId: 'catalog_exporter', domain: 'export', modulePath: '../../../scripts/export/export-assets.mjs',
  });
  const geometryToolchain = sha256Hex(canonicalJson({
    exporter, semanticTable: loadSemanticTableDigest(), sidecarRevision: EXPORT_SIDECAR_REVISION,
  }));
  return {
    geometryToolchain,
    forTarget(target) {
      const standalone = target.standaloneModulePath;
      const record = standalone ? {
        packId: target.packId, domain: 'standalone', modulePath: target.standaloneModulePath,
      } : records.get(target.packId);
      if (!record) throw new Error(`No source pack for ${target.entryId}`);
      const key = standalone ?? record.packId;
      if (!packDigests.has(key)) {
        const root = standalone && path.relative(REPO_ROOT, standalone).startsWith('..')
          ? path.dirname(standalone) : REPO_ROOT;
        packDigests.set(key, computeDropInPackSource(root, record, fileCache).digest);
      }
      return packDigests.get(key);
    },
  };
}

function computeBakeConfig(target, profile, options, source) {
  const hasProfile = Boolean(profile);
  const strictMaterials = hasProfile || Boolean(options.strictMaterials);
  const variant = options.variant === 'v2' || options.variant === 'variantB' ? 'v2' : 'v1';
  const meshMode = !hasProfile && options.meshMode === 'vertex' ? 'vertex' : 'atlas';
  const skipCvox = !hasProfile && Boolean(options.skipCvox);
  const stripOrganicApron = Boolean(options.stripOrganicApron);
  const maxCvoxBytes = hasProfile ? Infinity : options.maxCvoxBytes ?? DEFAULT_CATALOG_MAX_CVOX_BYTES;
  const maxGlbBytes = hasProfile ? 16 * 1024 * 1024 : options.maxGlbBytes ?? DEFAULT_CATALOG_MAX_GLB_BYTES;
  const packContentHash = source.forTarget(target);
  const config = {
    entryId: target.entryId, packId: target.packId, packContentHash, toolchain: source.geometryToolchain,
    variant, meshMode, skipCvox, maxCvoxBytes, maxGlbBytes, strictMaterials, habitatRound: profile?.round,
    ...(stripOrganicApron ? { stripOrganicApron: true } : {}),
  };
  return { geometryKey: sha256Hex(canonicalJson(config)), config };
}

function cachedMeta(outDir, target, prior, geometryKey) {
  if (!prior || prior.geometryKey !== geometryKey) return null;
  const prefix = path.join(outDir, target.entryId);
  const files = prior.artifacts;
  try {
    if (!files || !artifactIntact(`${prefix}.glb`, files.glb) || !artifactIntact(`${prefix}.meta.json`, files.meta) ||
        (files.cvox && !artifactIntact(`${prefix}.cvox`, files.cvox))) return null;
    const meta = readJson(`${prefix}.meta.json`, null);
    return meta?.entryId === target.entryId && meta?.packId === target.packId && meta.category === target.category &&
      meta.stats?.cvoxWritten === Boolean(files.cvox) ? meta : null;
  } catch {
    return null;
  }
}

function loadManifest(outDir) {
  const previous = readJson(path.join(outDir, 'catalog_manifest.json'), null);
  if (previous && (previous.schemaVersion !== 1 || !previous.entries || typeof previous.entries !== 'object' ||
      Array.isArray(previous.entries))) {
    throw new Error('Cannot merge malformed catalog manifest');
  }
  return previous;
}

function sortedFields(record) {
  return Object.fromEntries(Object.entries(record).sort(([a], [b]) => asciiCompare(a, b)));
}

function writeBakeState(outDir, bundle, entries, cache, registryVerification = null) {
  const catalogManifestPath = path.join(outDir, 'catalog_manifest.json');
  const cachePath = path.join(outDir, DEFAULT_BAKE_CACHE_FILENAME);
  const previous = loadManifest(outDir);
  const manifest = {
    schemaVersion: 1,
    generatedAt: previous?.generatedAt,
    bundle,
    totalAssets: Object.keys(entries).length,
    entries: sortedFields(entries),
  };
  if (canonicalJson(previous) !== canonicalJson(manifest)) {
    manifest.generatedAt = new Date().toISOString();
    writeJsonAtomic(catalogManifestPath, manifest);
  }
  const cacheData = {
    schemaVersion: 1,
    bakerVersion: BAKER_VERSION,
    ...(registryVerification ? { registryVerification } : {}),
    entries: sortedFields(cache),
  };
  let previousCache;
  try { previousCache = readJson(cachePath, null); } catch { previousCache = null; }
  if (canonicalJson(previousCache) !== canonicalJson(cacheData)) writeJsonAtomic(cachePath, cacheData);
  return { catalogManifestPath, cachePath, manifest };
}

function processExists(pid) {
  if (!Number.isSafeInteger(pid) || pid < 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error.code === 'ESRCH') return false;
    if (error.code === 'EPERM') return true;
    throw error;
  }
}

function lockBakeOutput(outDir, chunkWorker) {
  const lockDir = path.join(outDir, '.bake-lock');
  const ownerFile = path.join(lockDir, 'owner.json');
  const workerFile = path.join(lockDir, 'worker.json');
  if (chunkWorker) {
    if (readJson(ownerFile, null)?.pid !== process.ppid) {
      throw new Error('Catalog chunk worker must inherit its parent bake lock');
    }
    writeJsonAtomic(workerFile, { pid: process.pid });
    return () => fs.rmSync(workerFile, { force: true });
  }
  try {
    fs.mkdirSync(lockDir);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const observedLock = fs.statSync(lockDir, { throwIfNoEntry: false });
    if (!observedLock) return lockBakeOutput(outDir, false);
    const owner = readJson(ownerFile, null);
    const worker = readJson(workerFile, null);
    const lockAgeMs = Date.now() - observedLock.mtimeMs;
    const stale = (owner || lockAgeMs > 60_000) && !processExists(owner?.pid) && !processExists(worker?.pid);
    if (stale) {
      try {
        fs.mkdirSync(path.join(lockDir, 'recovery'));
      } catch (recoveryError) {
        if (recoveryError.code === 'ENOENT') return lockBakeOutput(outDir, false);
        if (recoveryError.code === 'EEXIST') throw new Error(`Catalog bake lock recovery is active in ${outDir}`);
        throw recoveryError;
      }
      if (fs.statSync(lockDir).ino === observedLock.ino) {
        fs.rmSync(lockDir, { recursive: true, force: true });
        return lockBakeOutput(outDir, false);
      }
      fs.rmdirSync(path.join(lockDir, 'recovery'));
    }
    throw new Error(`Another catalog bake is active in ${outDir}`);
  }
  try {
    writeJsonAtomic(ownerFile, { pid: process.pid });
  } catch (error) {
    fs.rmSync(lockDir, { recursive: true, force: true });
    throw error;
  }
  return () => fs.rmSync(lockDir, { recursive: true, force: true });
}

function runChunkChildProcess(chunkIds, options) {
  const args = [
    `--max-old-space-size=${CHUNK_WORKER_MAX_OLD_SPACE_MB}`,
    __filename, '--_chunk-worker', '--_registry', options.registryPath,
    '--ids', chunkIds.join(','), '--out', options.outDir, '--merge',
    '--variant', options.variant === 'v2' ? 'v2' : 'v1',
    '--mesh-mode', options.meshMode === 'vertex' ? 'vertex' : 'atlas',
    '--max-cvox-bytes', String(options.maxCvoxBytes ?? DEFAULT_CATALOG_MAX_CVOX_BYTES),
    '--max-glb-bytes', String(options.maxGlbBytes ?? DEFAULT_CATALOG_MAX_GLB_BYTES),
  ];
  if (options.skipCvox) args.push('--skip-cvox');
  if (options.force) args.push('--force');
  if (options.quiet) args.push('--quiet');
  if (options.worldMetadata) args.push('--_world-catalog');
  if (options.strictMaterials) args.push('--strict-materials');
  if (options.stripOrganicApron) args.push('--strip-organic-apron');
  if (options.tagPath) args.push('--tags', options.tagPath);
  if (options.resPrefix) args.push('--res-prefix', options.resPrefix);
  if (options.continueOnError) args.push('--continue-on-error');
  const proc = spawnSync(process.execPath, args, {
    cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', options.quiet ? 'pipe' : 'inherit'],
  });
  if (proc.error) throw proc.error;
  if (proc.status !== 0 && !proc.stdout) {
    throw new Error(`Chunk worker exited with code ${proc.status}: ${(proc.stderr || '').trim().slice(-600)}`);
  }
  const stdout = String(proc.stdout || '').trim();
  return JSON.parse(stdout.slice(stdout.indexOf('{')));
}

function selectBakeTargets(options, all, categories) {
  const bundle = options.bundle;
  const byId = new Map(all.map(target => [target.entryId, target]));
  const optionalResolvedIds = [];
  const optionalSkippedIds = [];
  const exemplarDir = options.heroExemplarsDir ?? HERO_AVATAR_EXEMPLARS_DIR;
  const missing = [];
  function resolveTarget(spec, optional = false) {
    const id = canonicalBakeId(spec.entryId);
    const live = byId.get(id);
    const standalone = live ? null : resolveStandaloneHeroExemplarTarget(id, exemplarDir);
    const target = live ?? (standalone && { ...standalone, route: WORLD_GLB_ROUTE });
    if (!target && !optional) missing.push(id);
    if (optional) (target ? optionalResolvedIds : optionalSkippedIds).push(id);
    return target && { ...target, sampleGroup: spec.sampleGroup ?? null };
  }
  let candidates;
  if (bundle === 'seed_world') {
    candidates = listSeedWorldBundleSpecs().map(spec => resolveTarget(spec));
    if (options.includeOptional !== false) {
      for (const spec of listSeedWorldOptionalSpecs()) candidates.push(resolveTarget(spec, true));
    }
  } else if (bundle && bundle !== 'all' && bundle !== 'custom_ids') {
    throw new Error(`Unknown catalog bundle "${bundle}" (supported: "seed_world", "all")`);
  } else if (options.ids?.length) {
    candidates = [...new Set(options.ids.map(canonicalBakeId))].map(entryId => resolveTarget({ entryId }));
  } else if (bundle === 'all' || options.all || options.bakeAll || options.changed || options.missing || categories) {
    candidates = all;
  } else {
    throw new Error('Specify --bundle seed_world, --changed, --missing, --all, --categories <csv>, or --ids id1,id2,...');
  }
  if (missing.length > 0) {
    throw new Error(`Unresolved catalog IDs (${missing.length}): ${missing.slice(0, 10).join(', ')}`);
  }
  const candidatesById = new Map(candidates.filter(Boolean).map(target => [target.entryId, target]));
  const selected = [...candidatesById.values()].filter(target => !categories || categories.includes(target.category));
  return { selected, optionalResolvedIds, optionalSkippedIds };
}

function buildInstalledEntry(target, meta, resPrefix, outDir, worldMetadata) {
  const result = buildCatalogManifestEntry(meta, resPrefix, outDir);
  if (worldMetadata && target.entry) {
    result.worldIngestion = {
      biome: target.entry.biome,
      culture: target.entry.culture,
      tags: target.entry.tags,
      ...(target.recipe ? { scaleSemantic: target.recipe.scaleSemantic, integration: target.recipe.integration } : {}),
      ...(target.tag ? { worldTags: target.tag } : {}),
    };
  }
  return result;
}

function recordInstalledEntry(entries, target, meta, resPrefix, outDir, worldMetadata) {
  const prior = entries[target.entryId];
  const next = buildInstalledEntry(target, meta, resPrefix, outDir, worldMetadata);
  // Old narrow wrappers can update geometry while carrying the world placement record forward.
  if (!next.worldIngestion && prior?.worldIngestion) next.worldIngestion = prior.worldIngestion;
  if (next.worldIngestion && !target.tag && prior?.worldIngestion?.worldTags) {
    next.worldIngestion.worldTags = prior.worldIngestion.worldTags;
  }
  entries[target.entryId] = next;
  return Boolean(prior && canonicalJson(prior) !== canonicalJson(next));
}

function summarizeGroups(targets, field) {
  const counts = {};
  for (const target of targets) {
    const key = target[field] || 'unassigned';
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return sortedFields(counts);
}

/** Real catalog baker for flat Godot assets, with shared caches for all entry points. */
export async function bakeCatalogBundle(options = {}) {
  const outDir = path.resolve(options.outDir ?? DEFAULT_CATALOG_OUT_DIR);
  if (options.dryRun) return runCatalogBake({ ...options, outDir });
  fs.mkdirSync(outDir, { recursive: true });
  const unlock = lockBakeOutput(outDir, options._chunkWorker);
  try {
    return await runCatalogBake({ ...options, outDir });
  } finally {
    unlock();
  }
}

async function runCatalogBake(options) {
  const startedAt = Date.now();
  const { outDir } = options;
  const categories = normalizeCategoriesOption(options.categories);
  const chunkSize = positiveInteger(options.chunkSize, '--chunk-size', DEFAULT_BAKE_CHUNK_SIZE);
  const limit = positiveInteger(options.limit, '--limit', null);
  const batchSpec = options.batch ? parseBatchSpec(options.batch) : null;
  const missingMode = Boolean(options.missing);
  const bundle = options.bundle ?? (options.all || options.bakeAll || options.changed || missingMode ? 'all' : 'custom_ids');
  const resPrefix = deriveResPrefix(outDir, options.resPrefix);
  const loadedCacheState = loadBakeCacheState(outDir);
  const expansionScope = loadExpansionScope();
  let registry = options.registry ?? tryLoadRegistry(loadedCacheState.registryVerification, expansionScope);
  let registryVerification = loadedCacheState.registryVerification;
  if (!registry) {
    registry = await buildBaselineCatalogRegistry(expansionScope);
    const diskReg = readJson(DEFAULT_REGISTRY_PATH, null);
    if (diskReg?.contentSha256 === registry.contentSha256) {
      const registryPackIds = new Set(registry.entries.map(row => row.packId));
      registryVerification = {
        registrySha256: registry.contentSha256,
        immediateSourcesDigest: computeRegistrySourcesDigest(
          listRegistryImmediateSources(expansionScope, registryPackIds),
        ),
      };
    }
  }
  const recipes = readLandformRecipes();
  const tags = readWorldTags(options.tagPath);
  const all = makeBakeTargets(registry, recipes, tags, readQualityFindings());
  const { selected, optionalResolvedIds, optionalSkippedIds } = selectBakeTargets(options, all, categories);
  const eligible = selected.filter(target => target.route === WORLD_GLB_ROUTE);
  const preSlicedEligible = missingMode
    ? [...eligible].sort((a, b) => asciiCompare(a.entryId, b.entryId))
    : (batchSpec ? sliceBatch([...eligible].sort((a, b) => asciiCompare(a.entryId, b.entryId)), batchSpec) : eligible);
  let targets = missingMode ? preSlicedEligible : preSlicedEligible.slice(0, limit ?? preSlicedEligible.length);
  const blockedRoutes = new Set([QUALITY_BLOCKED_ROUTE, MISSING_BUILD_ROUTE, UNCLASSIFIED_LANDFORM_ROUTE,
    'engineering_stub']);
  const blocked = selected.filter(target => blockedRoutes.has(target.route)).map(target => ({
    id: target.entryId, route: target.route, issues: target.issues ?? [],
  }));
  const explicitlyBlocked = Boolean(options.ids?.length && blocked.length > 0);
  const typed = selected.filter(target => target.route !== WORLD_GLB_ROUTE && !blockedRoutes.has(target.route));
  const priorManifest = loadManifest(outDir);
  const entries = options.mergeManifest === false ? {} : { ...priorManifest?.entries };
  const cache = loadedCacheState.entries;
  const nonGeometryIds = new Set(all.filter(target => target.route !== WORLD_GLB_ROUTE).map(target => target.entryId));
  const prunedIds = [];
  for (const id of new Set([...Object.keys(entries), ...Object.keys(cache)])) {
    if (nonGeometryIds.has(id) || isRetiredAssetId(id)) {
      if (Object.hasOwn(entries, id)) prunedIds.push(id);
      delete entries[id];
      delete cache[id];
    }
  }

  const profiles = loadHabitatProfiles();
  for (const [id, profile] of options.habitatProfiles ?? []) {
    if (!profiles.has(id)) profiles.set(id, profile);
  }
  const sources = targets.length > 0 ? packSourceDigests() : null;
  let pending = [];
  let skippedCount = 0;
  const skippedIds = [];
  let metadataUpdatedCount = 0;
  for (const target of targets) {
    const profile = profiles.get(target.entryId);
    const bakeConfig = computeBakeConfig(target, profile, options, sources);
    const meta = options.force ? null : cachedMeta(outDir, target, cache[target.entryId], bakeConfig.geometryKey);
    if (meta) {
      skippedCount += 1;
      skippedIds.push(target.entryId);
      if (recordInstalledEntry(entries, target, meta, resPrefix, outDir, options.worldMetadata)) {
        metadataUpdatedCount += 1;
      }
    } else {
      const id = target.entryId;
      const old = cache[id];
      let reason;
      if (options.force) reason = 'forced';
      else if (!fs.existsSync(path.join(outDir, id + '.glb')) || !fs.existsSync(path.join(outDir, id + '.meta.json'))) {
        reason = 'missing_artifact';
      } else if (!old?.geometryKey) reason = 'unverified_legacy_cache';
      else if (old.geometryKey !== bakeConfig.geometryKey) reason = 'geometry_inputs_changed';
      else reason = 'damaged_artifact';
      pending.push({ target, profile, reason, ...bakeConfig });
    }
  }

  const totalPendingBeforeSlice = pending.length;
  if (missingMode) {
    if (batchSpec) pending = sliceBatch(pending, batchSpec);
    if (limit !== null) pending = pending.slice(0, limit);
    targets = pending.map(row => row.target);
  }

  const categoryCounts = summarizeGroups(targets, 'category');
  const plan = {
    bundle, outDir, chunkSize, totalChunks: Math.ceil(targets.length / chunkSize),
    missingMode, batch: batchSpec,
    eligibleCount: eligible.length, selectedCount: targets.length, typedCount: typed.length,
    blockedCount: blocked.length, blocked,
    typedRouteCounts: summarizeGroups(typed, 'route'),
    pendingCount: pending.length, totalPendingBeforeSlice,
    missingIds: [], optionalResolvedIds, optionalSkippedIds,
    pendingReasons: summarizeGroups(pending, 'reason'),
    prunedIds: prunedIds.sort(asciiCompare), skippedCount, metadataUpdatedCount,
  };
  if (options.dryRun) {
    return { ...plan, ok: !explicitlyBlocked, dryRun: true, totalAssets: targets.length, failedCount: 0,
      pendingIds: pending.map(row => row.target.entryId),
      categories: Object.keys(categoryCounts), categoryCounts, groupCounts: summarizeGroups(targets, 'sampleGroup'),
      elapsedMs: Date.now() - startedAt };
  }

  const failed = [];
  const exportedIds = [];
  let exportedCount = 0;
  let chunksExecuted = 0;
  let state;
  const useWorkers = !options._chunkWorker && !options.habitatProfiles &&
    options.spawnChunks !== false && targets.length > chunkSize;
  if (useWorkers && pending.length > 0) {
    // Workers publish bounded batches one at a time. Written meshes always precede their index records.
    writeBakeState(outDir, bundle, entries, cache, registryVerification);
    const registryPath = path.join(outDir, '.bake-lock', 'registry.json');
    writeJsonAtomic(registryPath, registry);
    for (let offset = 0; offset < pending.length; offset += chunkSize) {
      const batch = pending.slice(offset, offset + chunkSize);
      if (!options.quiet) {
        console.error(`[bake-catalog] chunk ${chunksExecuted + 1}/${Math.ceil(pending.length / chunkSize)} (${batch.length} assets)`);
      }
      chunksExecuted += 1;
      try {
        const summary = runChunkChildProcess(batch.map(row => row.target.entryId), { ...options, registryPath });
        exportedCount += summary.exportedCount;
        skippedCount += summary.skippedCount;
        if (Array.isArray(summary.exportedIds)) exportedIds.push(...summary.exportedIds);
        if (Array.isArray(summary.skippedIds)) skippedIds.push(...summary.skippedIds);
        failed.push(...(summary.failed ?? []));
      } catch (error) {
        const receipts = loadBakeCacheStore(outDir);
        const errMsg = error?.message ?? String(error);
        for (const { target, geometryKey } of batch) {
          if (cachedMeta(outDir, target, receipts[target.entryId], geometryKey)) {
            exportedCount += 1;
            exportedIds.push(target.entryId);
          } else {
            failed.push({
              id: target.entryId,
              packId: target.packId,
              category: target.category,
              route: target.route,
              geometryKey,
              ...classifyBakeError(errMsg, target.category),
              error: errMsg,
            });
          }
        }
      }
      if (failed.length > 0 && !options.continueOnError) break;
    }
    state = writeBakeState(outDir, bundle, loadManifest(outDir).entries, loadBakeCacheStore(outDir), registryVerification);
  } else {
    let sinceLastFlush = 0;
    for (const { target, profile, geometryKey, config } of pending) {
      const staging = fs.mkdtempSync(path.join(outDir, '.bake-lock', 'asset-stage-'));
      try {
        const result = await exportSingleAsset({
          ...target, ...(target.standaloneModulePath ? { modulePath: target.standaloneModulePath } : {}),
        }, { ...config, outDir: staging, quiet: options.quiet, resume: false });
        if (result.meta.entryId !== target.entryId || result.meta.category !== target.category ||
            result.meta.packId !== target.packId) throw new Error('Exported asset identity differs from catalog');
        if (profile) verifyHabitatAsset(profile, result);
        cache[target.entryId] = {
          packId: target.packId, geometryKey, packContentHash: config.packContentHash,
          artifacts: publishStagedAsset(result, outDir),
        };
        recordInstalledEntry(entries, target, result.meta, resPrefix, outDir, options.worldMetadata);
        exportedCount += 1;
        exportedIds.push(target.entryId);
        sinceLastFlush += 1;
        if (sinceLastFlush >= 8) {
          writeBakeState(outDir, bundle, entries, cache, registryVerification);
          sinceLastFlush = 0;
        }
        if (!options.quiet) console.error(`[bake-catalog] exported ${target.entryId}`);
      } catch (error) {
        const errMsg = error?.message ?? String(error);
        failed.push({
          id: target.entryId,
          packId: target.packId,
          category: target.category,
          route: target.route,
          geometryKey,
          ...classifyBakeError(errMsg, target.category),
          error: errMsg,
        });
        if (!options.quiet) console.error(`[bake-catalog] FAILED ${target.entryId}: ${errMsg}`);
        if (!options.continueOnError) break;
      } finally {
        fs.rmSync(staging, { recursive: true, force: true });
      }
    }
    state = writeBakeState(outDir, bundle, entries, cache, registryVerification);
    chunksExecuted = pending.length > 0 ? 1 : 0;
  }

  let failedManifestPath = null;
  let failedManifestSummary = null;
  if (!options._chunkWorker) {
    const priorFailed = loadFailedManifest(outDir);
    if (failed.length > 0 || options.continueOnError || priorFailed.exists) {
      const reconciled = reconcileFailedManifest({
        priorEntries: priorFailed.entries,
        succeededIds: exportedIds,
        skippedIds,
        prunedIds,
        failedItems: failed,
      });
      writeJsonAtomic(priorFailed.path, reconciled);
      failedManifestPath = priorFailed.path;
      failedManifestSummary = reconciled.summary;
    }
  }

  let totalGlbBytes = 0;
  let totalCvoxBytes = 0;
  let totalMetaBytes = 0;
  for (const id of Object.keys(state.manifest.entries)) {
    totalGlbBytes += fs.statSync(path.join(outDir, `${id}.glb`), { throwIfNoEntry: false })?.size ?? 0;
    totalCvoxBytes += fs.statSync(path.join(outDir, `${id}.cvox`), { throwIfNoEntry: false })?.size ?? 0;
    totalMetaBytes += fs.statSync(path.join(outDir, `${id}.meta.json`), { throwIfNoEntry: false })?.size ?? 0;
  }
  const totalBytes = totalGlbBytes + totalCvoxBytes + totalMetaBytes + fs.statSync(state.catalogManifestPath).size;
  if (failed.length > 0 && !options.continueOnError && !options._chunkWorker) {
    const sample = failed.slice(0, 5).map(row => `${row.id}: ${row.error}`).join(', ');
    throw new Error(`Catalog bake failed for ${failed.length}/${targets.length} assets: ${sample}`);
  }
  return {
    ...plan, ...state, ok: !explicitlyBlocked && failed.length === 0, totalAssets: state.manifest.totalAssets,
    chunksExecuted, exportedCount, skippedCount, failedCount: failed.length,
    ...(options._chunkWorker ? { exportedIds, skippedIds } : {}),
    ...(failed.length ? { failed } : {}),
    ...(failedManifestPath ? { failedManifestPath, failedManifestSummary } : {}),
    elapsedMs: Date.now() - startedAt,
    totalGlbBytes, totalCvoxBytes, totalMetaBytes, totalBytes, totalMB: +(totalBytes / (1024 * 1024)).toFixed(2),
  };
}

function parseBakerCliArgs(argv) {
  const args = {
    mode: null,
    bundle: null,
    all: false,
    bakeAll: false,
    changed: false,
    missing: false,
    batch: null,
    categories: null,
    chunkSize: DEFAULT_BAKE_CHUNK_SIZE,
    resume: false,
    continueOnError: false,
    strictMaterials: false,
    stripOrganicApron: false,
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
    mergeManifest: true,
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
    } else if (tok === '--changed') {
      args.mode = 'catalog';
      args.changed = true;
      args.worldMetadata = true;
    } else if (tok === '--missing') {
      args.mode = 'catalog';
      args.missing = true;
      args.worldMetadata = true;
    } else if (tok === '--batch') {
      args.batch = argv[++i];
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
    } else if (tok === '--strict-materials') {
      args.strictMaterials = true;
    } else if (tok === '--strip-organic-apron') {
      args.stripOrganicApron = true;
    } else if (tok === '--no-strip-organic-apron') {
      args.stripOrganicApron = false;
    } else if (tok === '--_chunk-worker') {
      args._chunkWorker = true;
    } else if (tok === '--_registry') {
      args.registryPath = argv[++i];
    } else if (tok === '--_world-catalog') {
      args.worldMetadata = true;
    } else if (tok === '--tags') {
      args.tagPath = argv[++i];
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
    throw new Error('Specify --bundle seed_world, --changed, --missing, --bake-all, --all, --categories <csv>, --ids a,b,c, or --fixture');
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
    changed: args.changed,
    missing: args.missing,
    batch: args.batch,
    worldMetadata: args.worldMetadata,
    tagPath: args.tagPath,
    categories: args.categories,
    chunkSize: args.chunkSize,
    resume: args.resume,
    continueOnError: args.continueOnError,
    strictMaterials: args.strictMaterials,
    stripOrganicApron: args.stripOrganicApron,
    _chunkWorker: args._chunkWorker,
    registry: args.registryPath ? readJson(args.registryPath, null) : undefined,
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
  if (!summary.ok && !args._chunkWorker) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runCli().catch((err) => {
    console.error('[bake-catalog] Fatal:', err);
    process.exitCode = 1;
  });
}
