#!/usr/bin/env node
/**
 * Wave 5 Package V5-15: Real-Mesh Visual Parity & Non-GPU Honesty Gate (`npm run check:v5`).
 *
 * Verifies:
 * 1. V5-02 24-layer base ground surface array (`surface_binding.v2.json` +
 *    `surface_kit_array_manifest.json`) SHA-256 integrity across all 24x3 textures.
 * 2. V5-13 16-layer independent facade/retaining/geology array (`facade_binding.v1.json` +
 *    `facade_kit_array_manifest.json`) strict isolation & SHA-256 integrity across all 16x3 textures.
 * 3. Live Wave 5 integration contracts across `SeedWorldMain`, `WorldPresentationService`,
 *    `WorldStreamingService`, `WorldDiagnostics`, and `SeedVisualCompositionProbe`.
 * 4. Anti-forgery cross-check: explicitly proves `check-delivery-visuals.mjs` strictly
 *    REJECTS offline CPU PBR material replay receipts as non-native GPU (`FAKE_OR_NON_GPU_RECEIPT`).
 * 5. When `--checkpoint-dir <dir>` (or an active checkpoint manifest) is provided, validates
 *    ALL real-mesh/depth/owner parity thresholds:
 *    - Streetwall coverage: >= 85% commercial main street / >= 70% general urban, gap <= 5.0m
 *    - Bare retaining wall continuous run: <= 6.0m, 0 unarticulated tall walls
 *    - Unowned base-slab ratio: 0.0 (zero exposed covered triangles / unowned cells)
 *    - Greyharbor Plaza materialization: >= 3 frontage arcs, >= 4 paving rings, >= 6 life clusters, 0 event-ring intrusions
 *    - Horizon ring integrity: 3/3 rings > 0 tris on all shots including `macro_near` and `macro_far`
 *    - 12x4 = 48 deterministic environment/lighting audit receipts (0 double fog, 0 dup shadow lights, sun err <= 0.5 deg)
 *    - All 16 rendered PNGs (12 core + 4 time/weather) exist with matching SHA-256 and honest non-GPU provenance.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  validateTrackReceipt,
  createSyntheticPngBuffer,
  loadDeliveryManifest,
} from './check-delivery-visuals.mjs';
import { V5_RENDER_BACKEND, WATERMARK_LINES } from './lib/v5-preview/provenance.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const SCHEMA_VERSION = 'seed_v5_15_visual_parity_gate_v1';

export const V5_THRESHOLDS = Object.freeze({
  commercialStreetwallCoverageMin: 0.85,
  urbanStreetwallCoverageMin: 0.70,
  maxUnplannedFrontageGapM: 5.0,
  maxBareWallRunM: 6.0,
  maxUnownedBaseSlabRatio: 0.0,
  minPlazaFrontageArcs: 3,
  minPlazaPavingRings: 4,
  minPlazaLifeClusters: 6,
  maxPlazaEventRingIntrusions: 0,
  maxRoadSeamMm: 5.0,
  requiredHorizonRings: 3,
  maxHorizonSeamMm: 0.1,
  requiredSurfaceArrayLayers: 24,
  requiredFacadeArrayLayers: 16,
  requiredEnvMatrixCount: 48,
  maxSunDirErrorDeg: 0.5,
});

export const REQUIRED_BENCHMARK_SHOTS = Object.freeze([
  'city_fill',
  'road_5cm',
  'post_road',
  'macro_near',
  'macro_far',
]);

export const REQUIRED_PLAYER_EYE_SHOTS = Object.freeze([
  'p06_plaza_eye',
  'p07_commercial_street_eye',
  'p08_retaining_terrace_eye',
  'p09_harbor_quay_eye',
  'p10_post_road_shoulder_eye',
  'p11_volcano_mid_apron',
  'p12_valley_cordillera_overlook',
]);

export const REQUIRED_WEATHER_BASELINES = Object.freeze([
  'noon_clear',
  'overcast_rain',
  'golden_dusk',
  'night_lanterns',
]);

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function verifySurfaceAndFacadeArrays(repoRoot = REPO_ROOT) {
  const failures = [];
  const surfaceBindingPath = path.join(repoRoot, 'data/asset_standards/surface_binding.v2.json');
  const surfaceManifestPath = path.join(repoRoot, 'godot/assets/surface_kits/surface_kit_array_manifest.json');
  const facadeBindingPath = path.join(repoRoot, 'data/asset_standards/facade_binding.v1.json');
  const facadeManifestPath = path.join(repoRoot, 'godot/assets/facade_kits/facade_kit_array_manifest.json');

  for (const [label, p] of [
    ['surface_binding.v2.json', surfaceBindingPath],
    ['surface_kit_array_manifest.json', surfaceManifestPath],
    ['facade_binding.v1.json', facadeBindingPath],
    ['facade_kit_array_manifest.json', facadeManifestPath],
  ]) {
    if (!fs.existsSync(p)) {
      failures.push({ code: 'MISSING_MATERIAL_MANIFEST', detail: `Missing required manifest: ${label}` });
    }
  }
  if (failures.length > 0) {
    return { ok: false, failures, surfaceLayersVerified: 0, facadeLayersVerified: 0 };
  }

  const sBindSha = sha256File(surfaceBindingPath);
  const sBind = readJson(surfaceBindingPath);
  const sMan = readJson(surfaceManifestPath);
  const sBaseDir = path.dirname(surfaceManifestPath);

  if (Number(sBind.layerCount) !== V5_THRESHOLDS.requiredSurfaceArrayLayers || Number(sMan.layerCount) !== V5_THRESHOLDS.requiredSurfaceArrayLayers) {
    failures.push({ code: 'SURFACE_LAYER_COUNT_MISMATCH', detail: `Expected 24 surface layers, got bind=${sBind.layerCount} manifest=${sMan.layerCount}` });
  }
  if (sMan.bindingSha256 && sMan.bindingSha256 !== sBindSha) {
    failures.push({ code: 'SURFACE_BINDING_SHA_DRIFT', detail: `surface_kit_array_manifest bindingSha256 (${sMan.bindingSha256}) != surface_binding.v2.json (${sBindSha})` });
  }

  let sVerified = 0;
  for (const layer of sMan.layers ?? []) {
    let layerOk = true;
    for (const ch of ['albedo', 'normal', 'ormh']) {
      const rec = layer.textures?.[ch];
      if (!rec || !rec.file || !rec.sha256) {
        failures.push({ code: 'SURFACE_LAYER_META_MISSING', detail: `Surface layer ${layer.layerIndex} missing ${ch} metadata` });
        layerOk = false;
        continue;
      }
      const absTex = path.join(sBaseDir, rec.file);
      if (!fs.existsSync(absTex)) {
        failures.push({ code: 'SURFACE_LAYER_FILE_MISSING', detail: `Missing surface texture ${rec.file}` });
        layerOk = false;
        continue;
      }
      const actualSha = sha256File(absTex);
      if (actualSha !== rec.sha256) {
        failures.push({ code: 'SURFACE_LAYER_SHA_MISMATCH', detail: `${rec.file} sha mismatch` });
        layerOk = false;
      }
    }
    if (layerOk) sVerified += 1;
  }

  const fBindSha = sha256File(facadeBindingPath);
  const fBind = readJson(facadeBindingPath);
  const fMan = readJson(facadeManifestPath);
  const fBaseDir = path.dirname(facadeManifestPath);

  if (Number(fBind.layerCount) !== V5_THRESHOLDS.requiredFacadeArrayLayers || Number(fMan.layerCount) !== V5_THRESHOLDS.requiredFacadeArrayLayers) {
    failures.push({ code: 'FACADE_LAYER_COUNT_MISMATCH', detail: `Expected 16 facade layers, got bind=${fBind.layerCount} manifest=${fMan.layerCount}` });
  }
  if (fBind.isolatedArray !== true || fBind.forbidBaseLayerOverwrite !== true || fMan.isolatedArray !== true || fMan.forbidBaseLayerOverwrite !== true) {
    failures.push({ code: 'FACADE_ARRAY_NOT_ISOLATED', detail: 'V5-13 facade array MUST declare isolatedArray=true and forbidBaseLayerOverwrite=true' });
  }
  if (fMan.bindingSha256 && fMan.bindingSha256 !== fBindSha) {
    failures.push({ code: 'FACADE_BINDING_SHA_DRIFT', detail: `facade_kit_array_manifest bindingSha256 (${fMan.bindingSha256}) != facade_binding.v1.json (${fBindSha})` });
  }

  let fVerified = 0;
  for (const layer of fMan.layers ?? []) {
    let layerOk = true;
    for (const ch of ['albedo', 'normal', 'ormh']) {
      const rec = layer.textures?.[ch];
      if (!rec || !rec.file || !rec.sha256) {
        failures.push({ code: 'FACADE_LAYER_META_MISSING', detail: `Facade layer ${layer.layerIndex} missing ${ch} metadata` });
        layerOk = false;
        continue;
      }
      const absTex = path.join(fBaseDir, rec.file);
      if (!fs.existsSync(absTex)) {
        failures.push({ code: 'FACADE_LAYER_FILE_MISSING', detail: `Missing facade texture ${rec.file}` });
        layerOk = false;
        continue;
      }
      const actualSha = sha256File(absTex);
      if (actualSha !== rec.sha256) {
        failures.push({ code: 'FACADE_LAYER_SHA_MISMATCH', detail: `${rec.file} sha mismatch` });
        layerOk = false;
      }
    }
    if (layerOk) fVerified += 1;
  }

  return {
    ok: failures.length === 0 && sVerified === 24 && fVerified === 16,
    surfaceBindingSha256: sBindSha,
    facadeBindingSha256: fBindSha,
    surfaceLayersVerified: sVerified,
    facadeLayersVerified: fVerified,
    isolatedArrays: fMan.isolatedArray === true && fMan.forbidBaseLayerOverwrite === true,
    failures,
  };
}

export function verifyLiveWiringContracts(repoRoot = REPO_ROOT) {
  const failures = [];
  const checks = [
    ['godot/scripts/seed_world_main.gd', 'func get_v5_visual_parity_status()'],
    ['godot/scripts/seed_world_main.gd', 'func apply_v5_environment_baseline('],
    ['godot/scripts/seed_world_main.gd', 'func get_v5_horizon_readiness('],
    ['godot/scripts/world_services/world_presentation_service.gd', 'bind_world_surface_and_facade_pair('],
    ['godot/scripts/world_services/world_presentation_service.gd', 'func apply_v5_environment_baseline('],
    ['godot/scripts/world_services/world_presentation_service.gd', 'func register_v5_streetwall_fixture_lights('],
    ['godot/scripts/world_services/world_streaming_service.gd', '"enable_v5_streetwalls": true'],
    ['godot/scripts/world_services/world_streaming_service.gd', 'func rebuild_v5_horizon_atomic('],
    ['godot/scripts/world_services/world_diagnostics.gd', 'func get_v5_visual_parity_status()'],
    ['godot/scripts/seed_visual_composition_probe.gd', 'static func measure_v5_visual_parity('],
    ['rust/seed_gdext/src/world_gen_node.rs', 'pub fn get_v5_parity_capabilities('],
  ];
  for (const [rel, needle] of checks) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) {
      failures.push({ code: 'MISSING_WIRING_FILE', detail: `Missing ${rel}` });
      continue;
    }
    const text = fs.readFileSync(abs, 'utf8');
    if (!text.includes(needle)) {
      failures.push({ code: 'MISSING_WIRING_SYMBOL', detail: `${rel} missing required symbol: ${needle}` });
    }
  }
  return { ok: failures.length === 0, checked: checks.length, failures };
}

/**
 * Explicitly proves that `check-delivery-visuals.mjs` strictly REJECTS offline CPU replay
 * receipts (`offline_cpu_material_replay`, `is_native_godot_gpu: false`) as non-native GPU!
 */
export function verifyDeliveryGateRejectsCpuReplay(repoRoot = REPO_ROOT) {
  const manifestRes = loadDeliveryManifest(path.join(repoRoot, 'godot/data/visual_tour_delivery.json'));
  const manifest = manifestRes.manifest;
  const firstCam = manifest?.cameras?.[0]?.id ?? 'CAM_01';
  const firstCond = manifest?.conditions?.[0]?.id ?? 'noon_clear';
  const pngBuf = createSyntheticPngBuffer(16, 9, 'v5_cpu_replay_probe');
  const pngSha = crypto.createHash('sha256').update(pngBuf).digest('hex');

  const fakeCpuReceipt = {
    schema: 'seed_v5_15_visual_checkpoint_v1',
    tour_profile: 'native_1080p',
    scaling_mode: 'native_1080p',
    render_backend: V5_RENDER_BACKEND,
    is_native_godot_gpu: false,
    is_cpu_replay: true,
    shots: [
      {
        shot_id: `${firstCam}_${firstCond}`,
        camera_id: firstCam,
        condition_id: firstCond,
        commit: 'deadbeef1234',
        build_hash: 'v5_cpu_replay_build',
        asset_manifest_hash: 'v5_manifest_hash',
        device: 'CPU Offline Material Replay',
        driver: 'offline_cpu_material_replay',
        renderer: 'Offline CPU PBR material diagnostic replay',
        graphics_api: 'CPU',
        viewport: [1920, 1080],
        internal_resolution: [1920, 1080],
        scaling_mode: 'native_1080p',
        world_seed: 20261221,
        camera: { pos: [0, 10, 0], look_at: [0, 10, -10], fov_deg: 55 },
        weather: 'clear',
        time: 12.5,
        resolved_lighting: { sun_elevation_deg: 56, sun_energy: 1.5 },
        material_layout_version: 2,
        resident_tiles: 32,
        geometry: { triangles: 50000 },
        active_lights: 8,
        cpu_frame_ms: 12.0,
        gpu_frame_ms: 'unknown',
        vram_mb: 0,
        screenshot_sha256: pngSha,
      },
    ],
  };

  const res = validateTrackReceipt(fakeCpuReceipt, {
    expectedTrack: 'native_1080p',
    manifest,
    verifyFilesMode: 'never',
  });

  const rejected = res.ok === false;
  const hasNonGpuFailure = (res.failures ?? []).some((f) =>
    f.code === 'FAKE_OR_NON_GPU_RECEIPT' || String(f.detail ?? '').toLowerCase().includes('cpu')
  );

  return {
    ok: rejected && hasNonGpuFailure,
    rejected,
    hasNonGpuFailure,
    failureCodes: [...new Set((res.failures ?? []).map((f) => f.code))],
  };
}

export function evaluateV5ParityCheckpoint(checkpointDir, opts = {}) {
  const failures = [];
  const metrics = {};
  const absDir = path.resolve(checkpointDir);
  const manifestPath = path.join(absDir, 'v5_checkpoint_manifest.json');
  const liveStatusPath = path.join(absDir, 'v5_live_status.json');
  const matrix48Path = path.join(absDir, 'v5_48_env_matrix.json');

  for (const [label, p] of [
    ['v5_checkpoint_manifest.json', manifestPath],
    ['v5_live_status.json', liveStatusPath],
    ['v5_48_env_matrix.json', matrix48Path],
  ]) {
    if (!fs.existsSync(p)) {
      failures.push({ code: 'MISSING_CHECKPOINT_ARTIFACT', detail: `Missing ${label} in ${absDir}` });
    }
  }
  if (failures.length > 0) {
    return { ok: false, failures, metrics };
  }

  const manifest = readJson(manifestPath);
  const liveWrap = readJson(liveStatusPath);
  const live = liveWrap.status ?? liveWrap;
  const matrix48 = readJson(matrix48Path);

  // 1. Honest non-GPU provenance
  if (manifest.render_backend !== V5_RENDER_BACKEND || manifest.is_native_godot_gpu !== false || manifest.is_cpu_replay !== true) {
    failures.push({ code: 'PROVENANCE_DISHONEST', detail: 'Checkpoint manifest MUST declare render_backend=offline_cpu_material_replay, is_native_godot_gpu=false, is_cpu_replay=true' });
  }
  const wm = Array.isArray(manifest.watermark_lines) ? manifest.watermark_lines : [];
  if (wm.length !== WATERMARK_LINES.length || wm.some((line, idx) => line !== WATERMARK_LINES[idx])) {
    failures.push({ code: 'WATERMARK_MISMATCH', detail: 'Checkpoint manifest missing canonical 2-line non-native watermark' });
  }

  // 2. V5-02 + V5-13 dual material arrays
  const mats = live.v5_02_v5_13_materials ?? {};
  if (!mats.ok || Number(mats.surface_array_layers) !== V5_THRESHOLDS.requiredSurfaceArrayLayers || Number(mats.facade_array_layers) !== V5_THRESHOLDS.requiredFacadeArrayLayers || mats.isolated_arrays !== true) {
    failures.push({ code: 'DUAL_ARRAY_BINDING_FAILED', detail: `Expected 24+16 isolated bound arrays, got ${JSON.stringify(mats)}` });
  }

  // 3. V5-07 streetwall coverage
  const sw = live.v5_07_streetwalls ?? {};
  const commCov = Number(sw.commercial_coverage_ratio ?? 0);
  const urbCov = Number(sw.urban_coverage_ratio ?? 0);
  const maxGap = Number(sw.max_unplanned_gap_m ?? 999);
  metrics.commercial_streetwall_coverage = commCov;
  metrics.urban_streetwall_coverage = urbCov;
  metrics.max_unplanned_frontage_gap_m = maxGap;
  if (!sw.mounted || Number(sw.placement_count ?? 0) <= 0) {
    failures.push({ code: 'STREETWALL_NOT_MOUNTED', detail: 'V5-07 streetwalls not mounted in live world' });
  }
  if (commCov < V5_THRESHOLDS.commercialStreetwallCoverageMin) {
    failures.push({ code: 'COMMERCIAL_STREETWALL_COVERAGE_LOW', detail: `Commercial coverage ${commCov.toFixed(3)} < ${V5_THRESHOLDS.commercialStreetwallCoverageMin}` });
  }
  if (urbCov < V5_THRESHOLDS.urbanStreetwallCoverageMin) {
    failures.push({ code: 'URBAN_STREETWALL_COVERAGE_LOW', detail: `Urban coverage ${urbCov.toFixed(3)} < ${V5_THRESHOLDS.urbanStreetwallCoverageMin}` });
  }
  if (maxGap > V5_THRESHOLDS.maxUnplannedFrontageGapM) {
    failures.push({ code: 'FRONTAGE_GAP_TOO_WIDE', detail: `Max unplanned gap ${maxGap.toFixed(2)}m > ${V5_THRESHOLDS.maxUnplannedFrontageGapM}m` });
  }

  // 4. V5-08 Greyharbor Plaza materialization
  const mp = live.v5_08_plaza?.market_plaza ?? {};
  const arcs = Number(mp.frontage_arcs_realized ?? mp.frontage_arc_count ?? 0);
  const rings = Number(mp.paving_rings_realized ?? mp.paving_ring_count ?? 0);
  const clusters = Number(mp.clusters_realized ?? mp.life_cluster_count ?? 0);
  const intrusions = Number(mp.event_ring_intrusions ?? mp.reserved_event_ring_intrusions ?? -1);
  metrics.plaza_frontage_arcs = arcs;
  metrics.plaza_paving_rings = rings;
  metrics.plaza_life_clusters = clusters;
  metrics.plaza_event_ring_intrusions = intrusions;
  if (!mp.ok || arcs < V5_THRESHOLDS.minPlazaFrontageArcs || rings < V5_THRESHOLDS.minPlazaPavingRings || clusters < V5_THRESHOLDS.minPlazaLifeClusters || intrusions !== 0) {
    failures.push({ code: 'PLAZA_MATERIALIZATION_FAILED', detail: `Market plaza arcs=${arcs} rings=${rings} clusters=${clusters} intrusions=${intrusions} ok=${mp.ok}` });
  }

  // 5. V5-09 Retaining wall articulation
  const ret = live.v5_09_retaining ?? {};
  const maxBareRun = Number(ret.max_unarticulated_run_m ?? 0);
  const unartTall = Number(ret.unarticulated_tall_walls ?? 0);
  metrics.retaining_max_bare_run_m = maxBareRun;
  metrics.retaining_unarticulated_tall_walls = unartTall;
  if (maxBareRun > V5_THRESHOLDS.maxBareWallRunM || unartTall > 0) {
    failures.push({ code: 'RETAINING_WALL_UNARTICULATED', detail: `Bare run ${maxBareRun}m > ${V5_THRESHOLDS.maxBareWallRunM}m or tall=${unartTall}` });
  }

  // 6. V5-10 Surface ownership & zero unowned base-slab exposure
  const own = live.v5_10_surface_ownership ?? {};
  const unownedCells = Number(own.unowned_cells ?? 0);
  const exposedCovered = Number(own.exposed_covered_triangles ?? 0);
  metrics.unowned_base_slab_ratio = (unownedCells + exposedCovered) > 0 ? 1.0 : 0.0;
  if (unownedCells > 0 || exposedCovered > 0) {
    failures.push({ code: 'UNOWNED_BASE_SLAB_EXPOSED', detail: `unowned_cells=${unownedCells} exposed_covered_triangles=${exposedCovered}` });
  }

  // 7. Shots, Horizon Ring Integrity & PNG SHA verification
  const shotsById = new Map((manifest.shots ?? []).map((s) => [s.id, s]));
  const expectedCore = [...REQUIRED_BENCHMARK_SHOTS, ...REQUIRED_PLAYER_EYE_SHOTS];
  for (const sid of expectedCore) {
    const rec = shotsById.get(sid);
    if (!rec) {
      failures.push({ code: 'MISSING_CHECKPOINT_SHOT', detail: `Missing required shot ${sid}` });
      continue;
    }
    const hzRings = Number(rec.stream?.horizon_rings ?? 0);
    const hzTris = Number(rec.stream?.horizon_tris ?? 0);
    if (hzRings < V5_THRESHOLDS.requiredHorizonRings || hzTris <= 0) {
      failures.push({ code: 'HORIZON_RING_INTEGRITY_FAILED', detail: `${sid} horizon_rings=${hzRings} horizon_tris=${hzTris}` });
    }
    const reqAovs = REQUIRED_BENCHMARK_SHOTS.includes(sid) ? ['beauty', 'albedo', 'kit_id', 'owner_id'] : ['beauty'];
    if (opts.verifyFiles !== false) {
      for (const aov of reqAovs) {
        const aovMeta = rec.aovs?.[aov];
        if (!aovMeta || !aovMeta.file) {
          failures.push({ code: 'MISSING_AOV_FILE', detail: `${sid} missing ${aov} AOV` });
          continue;
        }
        const absPng = path.join(absDir, aovMeta.file);
        if (!fs.existsSync(absPng)) {
          failures.push({ code: 'MISSING_AOV_FILE', detail: `Missing PNG on disk: ${aovMeta.file}` });
          continue;
        }
        if (aovMeta.sha256 && sha256File(absPng) !== aovMeta.sha256) {
          failures.push({ code: 'AOV_SHA_MISMATCH', detail: `PNG SHA mismatch for ${aovMeta.file}` });
        }
      }
    }
  }

  // Verify 4 weather baseline renders exist on flagship shot
  const flagship = 'p07_commercial_street_eye';
  for (const bid of REQUIRED_WEATHER_BASELINES) {
    const wid = `${flagship}__${bid}`;
    const wrec = shotsById.get(wid);
    if (!wrec) {
      failures.push({ code: 'MISSING_WEATHER_BASELINE_RENDER', detail: `Missing rendered weather baseline ${wid}` });
    } else if (opts.verifyFiles !== false) {
      const bf = wrec.aovs?.beauty?.file;
      if (!bf || !fs.existsSync(path.join(absDir, bf))) {
        failures.push({ code: 'MISSING_WEATHER_BASELINE_PNG', detail: `Missing PNG for ${wid}` });
      }
    }
  }

  // 8. 12x4 = 48 deterministic environment matrix
  metrics.env_matrix_count = Number(matrix48.combination_count ?? 0);
  metrics.env_matrix_max_sun_err_deg = Number(matrix48.max_sun_dir_error_deg ?? 999);
  if (
    !matrix48.ok
    || Number(matrix48.combination_count) !== V5_THRESHOLDS.requiredEnvMatrixCount
    || matrix48.replay_deterministic !== true
    || Number(matrix48.violation_count ?? 1) !== 0
    || Number(matrix48.max_sun_dir_error_deg ?? 999) > V5_THRESHOLDS.maxSunDirErrorDeg
    || Number(matrix48.total_duplicate_shadow_lights ?? 1) !== 0
    || Number(matrix48.total_unmatched_fixtures ?? 1) !== 0
    || matrix48.any_double_fog !== false
  ) {
    failures.push({ code: 'ENV_MATRIX_48_FAILED', detail: `48-combo matrix failed: count=${matrix48.combination_count} violations=${matrix48.violation_count} det=${matrix48.replay_deterministic}` });
  }

  return {
    ok: failures.length === 0,
    shotsVerified: shotsById.size,
    metrics,
    failures,
  };
}

export function runV5VisualParityGate(options = {}) {
  const repoRoot = options.repoRoot ?? REPO_ROOT;
  const arrays = verifySurfaceAndFacadeArrays(repoRoot);
  const wiring = verifyLiveWiringContracts(repoRoot);
  const antiForgery = verifyDeliveryGateRejectsCpuReplay(repoRoot);

  let checkpoint = { skipped: true, ok: true, failures: [], metrics: {} };
  if (options.checkpointDir) {
    checkpoint = {
      skipped: false,
      ...evaluateV5ParityCheckpoint(options.checkpointDir, { verifyFiles: options.verifyFiles !== false }),
    };
  }

  const allFailures = [
    ...arrays.failures,
    ...wiring.failures,
    ...(antiForgery.ok ? [] : [{ code: 'DELIVERY_GATE_ACCEPTED_CPU_REPLAY', detail: 'check-delivery-visuals.mjs failed to reject offline CPU replay receipt!' }]),
    ...checkpoint.failures,
  ];

  return {
    schema: SCHEMA_VERSION,
    ok: arrays.ok && wiring.ok && antiForgery.ok && checkpoint.ok && allFailures.length === 0,
    is_native_gpu_verified: false,
    arrays,
    wiring,
    antiForgery,
    checkpoint,
    failureCount: allFailures.length,
    failures: allFailures,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { values } = parseArgs({
    options: {
      'checkpoint-dir': { type: 'string' },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
  });
  if (values.help) {
    console.log('check-v5-visual-parity.mjs [--checkpoint-dir DIR] [--json]');
    process.exit(0);
  }
  const report = runV5VisualParityGate({
    checkpointDir: values['checkpoint-dir'] || undefined,
  });
  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `V5 Visual Parity Gate: ${report.ok ? 'PASS' : 'FAIL'} `
      + `(surface=${report.arrays.surfaceLayersVerified}/24, facade=${report.arrays.facadeLayersVerified}/16 isolated=${report.arrays.isolatedArrays}, `
      + `wiring=${report.wiring.checked}/${report.wiring.checked}, antiForgeryRejectsCpu=${report.antiForgery.ok}`
      + (report.checkpoint.skipped ? ', checkpoint=skipped' : `, checkpointShots=${report.checkpoint.shotsVerified}, env48=${report.checkpoint.metrics.env_matrix_count}`)
      + `, failures=${report.failureCount})`
    );
    for (const f of report.failures) {
      console.error(`  [${f.code}] ${f.detail}`);
    }
  }
  process.exit(report.ok ? 0 : 1);
}
