#!/usr/bin/env node
/**
 * M4-03 Authoritative Native 72-Shot Delivery Visual Acceptance Gate.
 *
 * Implements Master Blueprint Section 4.1 & Section 6.1 fail-closed verification
 * for Chronicles of the Cinder Crown native Forward+ GPU delivery receipts:
 *
 * 1. 72 Base Shots Coverage:
 *    - Verifies all 12 frozen camera stations x 6 time/weather conditions
 *      (`dawn_clear`, `noon_clear`, `overcast`, `rain`, `dusk`, `night`) aligned
 *      with `godot/data/visual_tour_delivery.json`.
 * 2. All-Conditions Independence (Anti-Dusk-Masking Gate):
 *    - `noon_clear` and `overcast` MUST pass their own brightness, contrast,
 *      contact-shadow, readability, completeness, and anti-dusk-masking gates
 *      independently. Failing noon or overcast ALWAYS fails the overall gate
 *      regardless of how strong dusk or night look.
 * 3. Regional Specialty & Moving-Camera Coverage:
 *    - Verifies coverage of all 7 landform families (`impact`, `volcanic`,
 *      `erosion`, `karst`, `glacial`, `coastal`, `hydrothermal`), all 5 capitals,
 *      all 4 specialty domains (`snow`, `autumn`, `underground`, `interior`),
 *      and moving-camera telemetry (`flicker`, `lod_pop_count`,
 *      `temporal_ghosting`, `horizon_seam_continuity`).
 * 4. Strict Dual-Track Separation:
 *    - Validates Track A (`native_1080p`) and Track B (`default_scaling` /
 *      `default_player_scaling`) separately and HARD FAILS if a track mixes
 *      native 1080p shots with scaled shots.
 * 5. Full Provenance & Anti-Forgery Verification:
 *    - Enforces all 23 mandatory provenance fields, rejects Dummy / Mock /
 *      Headless / Null / CPU Replay / SwiftShader / llvmpipe / Mesa software
 *      renderers, and verifies actual PNG existence, non-empty IHDR dimensions,
 *      and exact SHA-256 match against `screenshot_sha256`.
 *
 * Usage:
 *   node scripts/engineering/check-delivery-visuals.mjs --receipts <path> [--manifest <path>] [--strict] [--verify-files] [--json]
 *   node scripts/engineering/check-delivery-visuals.mjs --native-receipts <path> --scaling-receipts <path> [--strict] [--json]
 *   node scripts/engineering/check-delivery-visuals.mjs --self-check [--json]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

import {
  EMPTY_SHA256,
  ZERO_SHA256,
  PNG_MAGIC,
  VALID_GRAPHICS_APIS,
  SHA256_HEX_RE,
  sha256Buffer,
  isValidSha256Hex,
  inspectNativeGpuProvenance,
  verifyPngArtifact,
} from './check-v07-visual-receipts.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const SCHEMA_VERSION = 'seed_m4_03_delivery_visual_gate_v1';
export const DEFAULT_MANIFEST_REL_PATH = 'godot/data/visual_tour_delivery.json';

export const TRACK_NATIVE_1080P = 'native_1080p';
export const TRACK_DEFAULT_SCALING = 'default_scaling';

export const CANONICAL_TRACKS = Object.freeze([
  TRACK_NATIVE_1080P,
  TRACK_DEFAULT_SCALING,
]);

export const TRACK_PROFILE_ALIASES = Object.freeze({
  native_1080p: TRACK_NATIVE_1080P,
  default_scaling: TRACK_DEFAULT_SCALING,
  default_player_scaling: TRACK_DEFAULT_SCALING,
});

export const INDEPENDENT_REQUIRED_CONDITIONS = Object.freeze([
  'noon_clear',
  'overcast',
]);

export const REQUIRED_LANDFORM_FAMILIES = Object.freeze([
  'impact',
  'volcanic',
  'erosion',
  'karst',
  'glacial',
  'coastal',
  'hydrothermal',
]);

export const REQUIRED_CAPITALS = Object.freeze([
  'pilot_port_hydro_megacity',
  'capital_morningstar_dawncrest',
  'capital_emeraldbough_whitebirch',
  'capital_copperanvil_ironvein',
  'capital_ironthorn_frostgate',
]);

export const REQUIRED_SPECIALTY_DOMAINS = Object.freeze([
  'snow',
  'autumn',
  'underground',
  'interior',
]);

export const REQUIRED_PROVENANCE_SPECS = Object.freeze([
  { name: 'commit', keys: ['commit'] },
  { name: 'build_hash', keys: ['build_hash'] },
  { name: 'asset_manifest_hash', keys: ['asset_manifest_hash'] },
  { name: 'device', keys: ['device'] },
  { name: 'driver', keys: ['driver'] },
  { name: 'renderer', keys: ['renderer'] },
  { name: 'graphics_api', keys: ['graphics_api'] },
  { name: 'viewport', keys: ['viewport'] },
  { name: 'internal_resolution', keys: ['internal_resolution'] },
  { name: 'scaling_mode', keys: ['scaling_mode'] },
  { name: 'world_seed', keys: ['world_seed'] },
  { name: 'camera', keys: ['camera'] },
  { name: 'weather', keys: ['weather'] },
  { name: 'time', keys: ['time'] },
  { name: 'resolved_lighting', keys: ['resolved_lighting'] },
  { name: 'material_layout_version', keys: ['material_layout_version'] },
  { name: 'resident_tiles', keys: ['resident_tiles'] },
  { name: 'geometry', keys: ['geometry'] },
  { name: 'active_lights', keys: ['active_lights'] },
  { name: 'cpu_frame', keys: ['cpu_frame', 'cpu_frame_ms'] },
  { name: 'gpu_frame', keys: ['gpu_frame', 'gpu_frame_ms'] },
  { name: 'vram', keys: ['vram', 'vram_mb'] },
  { name: 'screenshot_sha256', keys: ['screenshot_sha256'] },
]);

export const CONDITION_QUALITY_THRESHOLDS = Object.freeze({
  noon_clear: Object.freeze({
    time_hours_min: 10.5,
    time_hours_max: 14.5,
    required_weather: 'clear',
    sun_elevation_deg_min: 35.0,
    sun_energy_min: 1.0,
    brightness_min: 0.25,
    brightness_max: 0.85,
    contrast_min: 0.08,
    contrast_ratio_min: 1.8,
    blown_out_ratio_max: 0.05,
    crushed_black_ratio_max: 0.05,
    contact_shadow_score_min: 0.50,
    readability_score_min: 0.70,
    material_separation_min: 0.65,
    completeness_score_min: 0.95,
    void_pixel_ratio_max: 0.01,
  }),
  overcast: Object.freeze({
    time_hours_min: 10.0,
    time_hours_max: 16.0,
    required_weather: 'overcast',
    brightness_min: 0.20,
    brightness_max: 0.78,
    contrast_min: 0.06,
    contrast_ratio_min: 1.4,
    blown_out_ratio_max: 0.03,
    crushed_black_ratio_max: 0.05,
    contact_shadow_score_min: 0.55,
    readability_score_min: 0.70,
    material_separation_min: 0.65,
    completeness_score_min: 0.95,
    void_pixel_ratio_max: 0.01,
  }),
});

export const MOVING_CAMERA_THRESHOLDS = Object.freeze({
  min_sequences: 1,
  min_frames_per_sequence: 30,
  max_flicker_count: 0,
  max_flicker_rate: 0.0,
  max_lod_pop_count: 2,
  max_temporal_ghosting_score: 0.15,
  max_horizon_seam_px: 2.0,
  min_horizon_seam_continuity: 0.98,
});

const DUSK_OR_NIGHT_PRESET_RE = /(dusk|sundown|sunset|golden|night|dawn|twilight)/i;
const PLACEHOLDER_TOKEN_RE = /^(unknown|none|null|dummy|mock|unbaked_manifest|placeholder|todo|n\/a)$/i;

function makeFailure(code, category, detail, extra = {}) {
  return {
    code,
    category,
    track: extra.track ?? null,
    shot_id: extra.shot_id ?? null,
    detail,
    remediation: extra.remediation ?? defaultRemediation(code),
  };
}

function defaultRemediation(code) {
  switch (code) {
    case 'FAKE_OR_NON_GPU_RECEIPT':
      return 'Recapture on an authorized native Forward+ GPU host (Vulkan/D3D12/Metal); Dummy, Mock, Headless, Null, CPU Replay, and software rasterizers are prohibited.';
    case 'MIXED_SCALING_TRACK':
    case 'TRACK_PROFILE_MISMATCH':
    case 'DUAL_TRACK_DIRECTORIES_NOT_SEPARATED':
      return 'Run Track A (native_1080p) and Track B (default_scaling / default_player_scaling) as separate passes into separate output directories with zero cross-track mixing.';
    case 'NATIVE_1080P_RESOLUTION_VIOLATION':
    case 'NATIVE_1080P_SCALING_ACTIVE':
      return 'Capture Track A (native_1080p) at exact 1920x1080 viewport and 1920x1080 internal_resolution with HiDPI scaling bypassed.';
    case 'DEFAULT_SCALING_BYPASS_FORBIDDEN':
      return 'Capture Track B (default_scaling / default_player_scaling) with the shipped default player scaling policy active (bypass_hidpi_scaling=false).';
    case 'MISSING_BASE_SHOTS':
    case 'DUPLICATE_BASE_SHOT':
      return 'Capture all 12 frozen camera stations x 6 conditions = 72 unique base shots per track.';
    case 'NOON_CLEAR_INDEPENDENT_PASS_FAILED':
    case 'NOON_DUSK_MASKING_FORBIDDEN':
    case 'OVERCAST_INDEPENDENT_PASS_FAILED':
    case 'OVERCAST_DUSK_MASKING_FORBIDDEN':
      return 'Fix noon_clear and overcast lighting, exposure, AO/contact shadows, and readability directly; dusk/golden-hour presets cannot compensate for midday or overcast failures.';
    case 'MISSING_LANDFORM_FAMILY_COVERAGE':
    case 'MISSING_CAPITAL_COVERAGE':
    case 'MISSING_SPECIALTY_DOMAIN_COVERAGE':
      return 'Capture verified native GPU specialty shots covering all 7 landform families, all 5 capitals, and snow/autumn/underground/interior domains.';
    case 'MISSING_MOVING_CAMERA_COVERAGE':
    case 'MOVING_CAMERA_TELEMETRY_MISSING':
    case 'MOVING_CAMERA_FLICKER_EXCEEDED':
    case 'MOVING_CAMERA_LOD_POP_EXCEEDED':
    case 'MOVING_CAMERA_GHOSTING_EXCEEDED':
    case 'MOVING_CAMERA_HORIZON_SEAM_EXCEEDED':
      return 'Record moving-camera traversal sequences (>= 30 frames) with 0 flicker, <= 2 LOD pops, temporal ghosting <= 0.15, and horizon seam error <= 2.0 px.';
    case 'SCREENSHOT_FILE_MISSING':
    case 'SCREENSHOT_INVALID_PNG_HEADER':
    case 'SCREENSHOT_EMPTY_PNG_DIMENSIONS':
    case 'SCREENSHOT_SHA256_MISMATCH':
    case 'SCREENSHOT_SHA256_INVALID':
      return 'Ensure every shot references an intact, non-empty PNG on disk whose SHA-256 matches screenshot_sha256 verbatim.';
    default:
      return 'Resolve the reported delivery visual contract failure and rerun check-delivery-visuals.mjs.';
  }
}

function readJsonSafe(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return { ok: true, data: JSON.parse(raw) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export function normalizeTrackName(raw) {
  const clean = String(raw ?? '').trim().toLowerCase();
  return TRACK_PROFILE_ALIASES[clean] ?? null;
}

function isValidResolutionPair(val) {
  return (
    Array.isArray(val) &&
    val.length >= 2 &&
    Number.isFinite(Number(val[0])) &&
    Number.isFinite(Number(val[1])) &&
    Number(val[0]) > 0 &&
    Number(val[1]) > 0
  );
}

function vec3Close(a, b, tol = 0.05) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length < 3 || b.length < 3) {
    return false;
  }
  return (
    Math.abs(Number(a[0]) - Number(b[0])) <= tol &&
    Math.abs(Number(a[1]) - Number(b[1])) <= tol &&
    Math.abs(Number(a[2]) - Number(b[2])) <= tol
  );
}

function hasDefinedKey(obj, key) {
  return (
    obj !== null &&
    typeof obj === 'object' &&
    Object.prototype.hasOwnProperty.call(obj, key) &&
    obj[key] !== undefined &&
    obj[key] !== null
  );
}

function extractTimeHours(shot) {
  if (typeof shot.time === 'number' && Number.isFinite(shot.time)) {
    return shot.time;
  }
  if (shot.time && typeof shot.time === 'object' && Number.isFinite(Number(shot.time.hours))) {
    return Number(shot.time.hours);
  }
  if (typeof shot.time_hours === 'number' && Number.isFinite(shot.time_hours)) {
    return shot.time_hours;
  }
  return NaN;
}

function extractFrameMs(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return { value: raw, p95: raw, sample_count: 1, verified: true, structured: false };
  }
  if (raw && typeof raw === 'object') {
    const val = Number(raw.median ?? raw.mean ?? raw.p95 ?? raw.ms ?? NaN);
    const p95 = Number(raw.p95 ?? raw.p95_ms ?? val);
    const sc = Number(raw.sample_count ?? 0);
    return {
      value: val,
      p95,
      sample_count: Number.isFinite(sc) ? sc : 0,
      verified: raw.verified !== false,
      structured: true,
    };
  }
  return { value: NaN, p95: NaN, sample_count: 0, verified: false, structured: false };
}

function extractVramMb(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw;
  }
  if (raw && typeof raw === 'object') {
    return Number(raw.used_mb ?? raw.mb ?? raw.vram_mb ?? NaN);
  }
  return NaN;
}

function extractShotVisualMetrics(shot) {
  const raw = shot.visual_metrics ?? shot.image_metrics ?? shot.quality_metrics ?? null;
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  return raw;
}

function firstFiniteNumber(obj, keys) {
  if (!obj || typeof obj !== 'object') return NaN;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') {
      const n = Number(obj[k]);
      if (Number.isFinite(n)) return n;
    }
  }
  return NaN;
}

function collectStringValues(raw) {
  const out = [];
  if (typeof raw === 'string' && raw.trim()) {
    out.push(raw.trim().toLowerCase());
  } else if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item === 'string' && item.trim()) {
        out.push(item.trim().toLowerCase());
      }
    }
  }
  return out;
}

export function loadDeliveryManifest(manifestPath = path.join(REPO_ROOT, DEFAULT_MANIFEST_REL_PATH)) {
  const abs = path.resolve(manifestPath);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    return {
      ok: false,
      path: abs,
      manifest: null,
      failures: [
        makeFailure('MANIFEST_NOT_FOUND', 'manifest', `Delivery manifest not found: ${abs}`),
      ],
    };
  }
  const parsed = readJsonSafe(abs);
  if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object') {
    return {
      ok: false,
      path: abs,
      manifest: null,
      failures: [
        makeFailure('MANIFEST_INVALID', 'manifest', `Failed to parse delivery manifest ${abs}: ${parsed.error || 'not an object'}`),
      ],
    };
  }

  const m = parsed.data;
  const failures = [];
  const cameras = Array.isArray(m.cameras) ? m.cameras : [];
  const conditions = Array.isArray(m.conditions) ? m.conditions : [];
  const cameraOrder = Array.isArray(m.camera_order) ? m.camera_order : cameras.map((c) => c.id);
  const conditionOrder = Array.isArray(m.condition_order) ? m.condition_order : conditions.map((c) => c.id);

  if (cameras.length !== 12 || cameraOrder.length !== 12) {
    failures.push(
      makeFailure(
        'MANIFEST_INVALID',
        'manifest',
        `Delivery manifest must define exactly 12 frozen camera stations (found cameras=${cameras.length}, camera_order=${cameraOrder.length})`
      )
    );
  }
  if (conditions.length !== 6 || conditionOrder.length !== 6) {
    failures.push(
      makeFailure(
        'MANIFEST_INVALID',
        'manifest',
        `Delivery manifest must define exactly 6 time/weather conditions (found conditions=${conditions.length}, condition_order=${conditionOrder.length})`
      )
    );
  }
  if (Number(m.expected_total_shots ?? cameras.length * conditions.length) !== 72) {
    failures.push(
      makeFailure(
        'MANIFEST_INVALID',
        'manifest',
        `Delivery manifest expected_total_shots must be 72 (got ${m.expected_total_shots})`
      )
    );
  }

  const condById = new Map(conditions.map((c) => [c.id, c]));
  for (const reqCond of INDEPENDENT_REQUIRED_CONDITIONS) {
    const spec = condById.get(reqCond);
    if (!spec || spec.independentPassRequired !== true) {
      failures.push(
        makeFailure(
          'MANIFEST_INVALID',
          'manifest',
          `Delivery manifest must mark condition '${reqCond}' with independentPassRequired: true`
        )
      );
    }
  }

  const policy = m.honesty_policy || {};
  if (
    policy.native_gpu_required !== true ||
    policy.allow_dummy_headless === true ||
    policy.allow_mock_renderer === true ||
    policy.allow_cpu_replay === true ||
    policy.allow_profile_mixing === true ||
    policy.allow_dusk_compensation_for_noon_or_overcast === true
  ) {
    failures.push(
      makeFailure(
        'MANIFEST_INVALID',
        'manifest',
        'Delivery manifest honesty_policy must forbid dummy/mock/cpu_replay/profile_mixing/dusk_compensation and require native GPU'
      )
    );
  }

  return {
    ok: failures.length === 0,
    path: abs,
    manifest: m,
    failures,
  };
}

function validateShotRecord(shot, ctx) {
  const {
    parentReceipt,
    baseDir,
    trackName,
    expectedWorldSeed,
    cameraMap,
    conditionMap,
    verifyFilesMode,
    strict,
    isBaseShot,
  } = ctx;

  const failures = [];
  const warnings = [];
  const shotId = String(shot?.camera_id || shot?.id || shot?.shot_id || 'unknown_shot');

  if (!shot || typeof shot !== 'object') {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Shot record '${shotId}' is not an object`, {
        track: trackName,
        shot_id: shotId,
      })
    );
    return { ok: false, shotId, failures, warnings, sha: '', scalingRatio: null, fileVerified: false };
  }

  // 1. All 23 mandatory provenance fields + is_native_gpu_verified
  const missingFields = [];
  for (const spec of REQUIRED_PROVENANCE_SPECS) {
    const present = spec.keys.some((k) => hasDefinedKey(shot, k));
    if (!present) {
      missingFields.push(spec.name);
    }
  }
  if (!hasDefinedKey(shot, 'is_native_gpu_verified') && !hasDefinedKey(parentReceipt, 'is_native_gpu_verified')) {
    missingFields.push('is_native_gpu_verified');
  }
  if (missingFields.length > 0) {
    failures.push(
      makeFailure(
        'PROVENANCE_FIELD_MISSING',
        'provenance',
        `Shot '${shotId}' missing mandatory provenance fields: ${missingFields.join(', ')}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  // 2. Provenance value integrity (non-placeholder hashes/seeds/camera/telemetry)
  const commit = String(shot.commit ?? '').trim();
  if (commit.length < 7 || PLACEHOLDER_TOKEN_RE.test(commit)) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Shot '${shotId}' has invalid commit '${commit}'`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }
  const buildHash = String(shot.build_hash ?? '').trim();
  if (buildHash.length < 8 || PLACEHOLDER_TOKEN_RE.test(buildHash)) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Shot '${shotId}' has invalid build_hash '${buildHash}'`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }
  const manifestHash = String(shot.asset_manifest_hash ?? '').trim();
  if (manifestHash.length < 8 || PLACEHOLDER_TOKEN_RE.test(manifestHash)) {
    failures.push(
      makeFailure(
        'PROVENANCE_FIELD_INVALID',
        'provenance',
        `Shot '${shotId}' has invalid asset_manifest_hash '${manifestHash}'`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  const matLayoutVer = String(shot.material_layout_version ?? '').trim();
  if (!matLayoutVer || PLACEHOLDER_TOKEN_RE.test(matLayoutVer)) {
    failures.push(
      makeFailure(
        'PROVENANCE_FIELD_INVALID',
        'provenance',
        `Shot '${shotId}' material_layout_version must be non-empty`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  const worldSeed = Number(shot.world_seed);
  if (!Number.isInteger(worldSeed) || worldSeed <= 0) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Shot '${shotId}' world_seed must be a positive integer`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  } else if (expectedWorldSeed && worldSeed !== expectedWorldSeed) {
    failures.push(
      makeFailure(
        'PROVENANCE_FIELD_INVALID',
        'provenance',
        `Shot '${shotId}' world_seed ${worldSeed} does not match manifest world_seed ${expectedWorldSeed}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  if (
    !shot.camera ||
    typeof shot.camera !== 'object' ||
    !Array.isArray(shot.camera.pos) ||
    shot.camera.pos.length < 3 ||
    !Array.isArray(shot.camera.look_at) ||
    shot.camera.look_at.length < 3 ||
    !Number.isFinite(Number(shot.camera.fov_deg)) ||
    Number(shot.camera.fov_deg) <= 0
  ) {
    failures.push(
      makeFailure(
        'PROVENANCE_FIELD_INVALID',
        'provenance',
        `Shot '${shotId}' camera object must include 3D pos, 3D look_at, and positive fov_deg`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  if (!shot.resolved_lighting || typeof shot.resolved_lighting !== 'object') {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Shot '${shotId}' resolved_lighting must be an object`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }
  if (
    shot.resident_tiles === null ||
    (typeof shot.resident_tiles !== 'object' && (!Number.isFinite(Number(shot.resident_tiles)) || Number(shot.resident_tiles) < 0))
  ) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Shot '${shotId}' resident_tiles must be an object or non-negative count`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }
  if (!shot.geometry || typeof shot.geometry !== 'object') {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Shot '${shotId}' geometry telemetry must be an object`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }
  if (
    shot.active_lights === null ||
    (typeof shot.active_lights !== 'object' && (!Number.isFinite(Number(shot.active_lights)) || Number(shot.active_lights) < 0))
  ) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Shot '${shotId}' active_lights must be an object or non-negative count`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }

  const cpuFrame = extractFrameMs(shot.cpu_frame ?? shot.cpu_frame_ms);
  if (!Number.isFinite(cpuFrame.value) || cpuFrame.value < 0) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'telemetry', `Shot '${shotId}' cpu_frame/cpu_frame_ms must be non-negative`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }
  const gpuFrame = extractFrameMs(shot.gpu_frame ?? shot.gpu_frame_ms);
  if (!Number.isFinite(gpuFrame.value) || gpuFrame.value < 0) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'telemetry', `Shot '${shotId}' gpu_frame/gpu_frame_ms must be non-negative`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  } else if (strict && (!gpuFrame.verified || gpuFrame.value <= 0)) {
    failures.push(
      makeFailure(
        'GPU_TIMING_UNVERIFIED',
        'telemetry',
        `Shot '${shotId}' strict mode requires verified positive GPU frame timing (got value=${gpuFrame.value}, verified=${gpuFrame.verified})`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  const vramVal = extractVramMb(shot.vram ?? shot.vram_mb);
  if (!Number.isFinite(vramVal) || vramVal < 0) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'telemetry', `Shot '${shotId}' vram/vram_mb must be non-negative`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }

  // 3. Hard-reject Dummy / Mock / Headless / Null / CPU Replay / SwiftShader / llvmpipe / Mesa software
  const mergedGpuMeta = {
    ...parentReceipt,
    ...shot,
    device: shot.device ?? shot.gpu_device ?? parentReceipt.device ?? parentReceipt.gpu_device,
    driver: shot.driver ?? shot.rendering_driver ?? parentReceipt.driver ?? parentReceipt.rendering_driver,
    renderer: shot.renderer ?? shot.rendering_method ?? parentReceipt.renderer ?? parentReceipt.rendering_method,
    graphics_api: shot.graphics_api ?? parentReceipt.graphics_api,
    display_server: shot.display_server ?? parentReceipt.display_server,
    proof_backend: shot.proof_backend ?? parentReceipt.proof_backend,
    native_godot_forward_plus: shot.native_godot_forward_plus ?? parentReceipt.native_godot_forward_plus,
    is_native_gpu_verified: shot.is_native_gpu_verified ?? parentReceipt.is_native_gpu_verified,
    is_mock_test: shot.is_mock_test === true || parentReceipt.is_mock_test === true,
    mock_simulated_forward_plus:
      shot.mock_simulated_forward_plus === true || parentReceipt.mock_simulated_forward_plus === true,
    is_cpu_replay: shot.is_cpu_replay === true || parentReceipt.is_cpu_replay === true || shot.cpu_replay === true || parentReceipt.cpu_replay === true,
    is_dummy: shot.is_dummy === true || parentReceipt.is_dummy === true,
    is_headless: shot.is_headless === true || parentReceipt.is_headless === true,
    is_software_renderer: shot.is_software_renderer === true || parentReceipt.is_software_renderer === true,
  };
  const gpuCheck = inspectNativeGpuProvenance(mergedGpuMeta, {
    requireGraphicsApi: true,
    requireVerifiedFlag: true,
    requireDisplayServer: true,
  });
  if (!gpuCheck.valid) {
    failures.push(
      makeFailure(
        'FAKE_OR_NON_GPU_RECEIPT',
        'native_gpu_honesty',
        `Shot '${shotId}' rejected as non-GPU or forged provenance: ${gpuCheck.reasons.join(', ')}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  // 4. Post-draw frame lock check
  if (shot.post_draw_verified !== true) {
    failures.push(
      makeFailure(
        'POST_DRAW_NOT_VERIFIED',
        'capture_integrity',
        `Shot '${shotId}' must set post_draw_verified === true`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  // 5. Strict Dual-Track & Resolution Separation
  const rawScalingMode = String(shot.scaling_mode ?? '').trim();
  const rawTourProfile = String(shot.tour_profile ?? '').trim();
  const normScalingTrack = normalizeTrackName(rawScalingMode);
  const normProfileTrack = rawTourProfile ? normalizeTrackName(rawTourProfile) : null;

  if (!normScalingTrack) {
    failures.push(
      makeFailure(
        'MIXED_SCALING_TRACK',
        'track_separation',
        `Shot '${shotId}' has invalid scaling_mode '${rawScalingMode}' (expected native_1080p, default_scaling, or default_player_scaling)`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  if (rawTourProfile && !normProfileTrack) {
    failures.push(
      makeFailure(
        'MIXED_SCALING_TRACK',
        'track_separation',
        `Shot '${shotId}' has invalid tour_profile '${rawTourProfile}'`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  if (normScalingTrack && normProfileTrack && normScalingTrack !== normProfileTrack) {
    failures.push(
      makeFailure(
        'MIXED_SCALING_TRACK',
        'track_separation',
        `Shot '${shotId}' mixes scaling_mode '${rawScalingMode}' with tour_profile '${rawTourProfile}'`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  if (trackName && normScalingTrack && normScalingTrack !== trackName) {
    failures.push(
      makeFailure(
        'MIXED_SCALING_TRACK',
        'track_separation',
        `Shot '${shotId}' declares scaling_mode '${rawScalingMode}' (${normScalingTrack}) inside Track '${trackName}'`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  let scalingRatio = null;
  const vpValid = isValidResolutionPair(shot.viewport);
  const intValid = isValidResolutionPair(shot.internal_resolution);
  if (!vpValid) {
    failures.push(
      makeFailure('PROVENANCE_FIELD_INVALID', 'resolution', `Shot '${shotId}' viewport must be [w, h] > 0`, {
        track: trackName,
        shot_id: shotId,
      })
    );
  }
  if (!intValid) {
    failures.push(
      makeFailure(
        'PROVENANCE_FIELD_INVALID',
        'resolution',
        `Shot '${shotId}' internal_resolution must be [w, h] > 0`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const scalingDetails =
    shot.scaling_details && typeof shot.scaling_details === 'object' ? shot.scaling_details : {};
  if (vpValid && intValid) {
    const [vw, vh] = shot.viewport.map(Number);
    const [iw, ih] = shot.internal_resolution.map(Number);
    scalingRatio = Number((ih / vh).toFixed(4));

    if (trackName === TRACK_NATIVE_1080P) {
      if (vw !== 1920 || vh !== 1080 || iw !== 1920 || ih !== 1080) {
        failures.push(
          makeFailure(
            'NATIVE_1080P_RESOLUTION_VIOLATION',
            'track_separation',
            `Track A (native_1080p) shot '${shotId}' requires viewport=[1920,1080] and internal_resolution=[1920,1080], got viewport=[${vw},${vh}] internal=[${iw},${ih}]`,
            { track: trackName, shot_id: shotId }
          )
        );
      }
      if (
        scalingDetails.hidpi_cap_active === true ||
        (Number.isFinite(Number(scalingDetails.scaling_3d_scale)) && Number(scalingDetails.scaling_3d_scale) < 0.999)
      ) {
        failures.push(
          makeFailure(
            'NATIVE_1080P_SCALING_ACTIVE',
            'track_separation',
            `Track A (native_1080p) shot '${shotId}' must not activate HiDPI 3D downscaling`,
            { track: trackName, shot_id: shotId }
          )
        );
      }
    } else if (trackName === TRACK_DEFAULT_SCALING) {
      if (scalingDetails.bypass_hidpi_scaling === true || scalingDetails.visual_tour_bypass === true) {
        failures.push(
          makeFailure(
            'DEFAULT_SCALING_BYPASS_FORBIDDEN',
            'track_separation',
            `Track B (default_scaling) shot '${shotId}' must not enable visual-tour scaling bypass`,
            { track: trackName, shot_id: shotId }
          )
        );
      }
    }
  }

  // 6. Base shot camera & condition contract verification
  const baseCameraId = String(
    shot.base_camera_id ??
      (shot.camera && typeof shot.camera === 'object' ? shot.camera.base_camera_id ?? shot.camera.id : '') ??
      shot.tour_camera_id ??
      ''
  ).trim();
  const conditionId = String(shot.condition_id ?? '').trim();
  const timeH = extractTimeHours(shot);
  const weather = String(shot.weather ?? shot.weather_id ?? '').trim().toLowerCase();

  if (isBaseShot) {
    const camSpec = cameraMap.get(baseCameraId);
    if (!camSpec) {
      failures.push(
        makeFailure(
          'UNKNOWN_BASE_CAMERA',
          'camera_contract',
          `Shot '${shotId}' references unknown base_camera_id '${baseCameraId}'`,
          { track: trackName, shot_id: shotId }
        )
      );
    } else {
      const livePos =
        (shot.camera && typeof shot.camera === 'object' ? shot.camera.pos : null) ?? shot.cam_pos;
      const liveFov = Number(
        (shot.camera && typeof shot.camera === 'object' ? shot.camera.fov_deg : undefined) ?? shot.fov_deg
      );
      if (!vec3Close(livePos, camSpec.pos, 0.05)) {
        failures.push(
          makeFailure(
            'CAMERA_POSE_DRIFT',
            'camera_contract',
            `Shot '${shotId}' camera position drifted from frozen station '${baseCameraId}'`,
            { track: trackName, shot_id: shotId }
          )
        );
      }
      if (!Number.isFinite(liveFov) || Math.abs(liveFov - Number(camSpec.fov_deg)) > 0.1) {
        failures.push(
          makeFailure(
            'CAMERA_FOV_DRIFT',
            'camera_contract',
            `Shot '${shotId}' FOV ${liveFov} drifted from frozen station '${baseCameraId}' (${camSpec.fov_deg})`,
            { track: trackName, shot_id: shotId }
          )
        );
      }
    }

    const condSpec = conditionMap.get(conditionId);
    if (!condSpec) {
      failures.push(
        makeFailure(
          'UNKNOWN_CONDITION',
          'condition_contract',
          `Shot '${shotId}' references unknown condition_id '${conditionId}'`,
          { track: trackName, shot_id: shotId }
        )
      );
    } else {
      if (!Number.isFinite(timeH) || Math.abs(timeH - Number(condSpec.time_of_day_hours)) > 0.5) {
        failures.push(
          makeFailure(
            'SHOT_TIME_MISMATCH',
            'condition_contract',
            `Shot '${shotId}' time ${timeH}h does not match condition '${conditionId}' (${condSpec.time_of_day_hours}h)`,
            { track: trackName, shot_id: shotId }
          )
        );
      }
      if (weather !== String(condSpec.weather_id).toLowerCase()) {
        failures.push(
          makeFailure(
            'SHOT_WEATHER_MISMATCH',
            'condition_contract',
            `Shot '${shotId}' weather '${weather}' does not match condition '${conditionId}' ('${condSpec.weather_id}')`,
            { track: trackName, shot_id: shotId }
          )
        );
      }
    }
  } else {
    if (!Number.isFinite(timeH) || timeH < 0 || timeH > 24) {
      failures.push(
        makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Specialty shot '${shotId}' time must be in [0, 24]`, {
          track: trackName,
          shot_id: shotId,
        })
      );
    }
    if (!weather) {
      failures.push(
        makeFailure('PROVENANCE_FIELD_INVALID', 'provenance', `Specialty shot '${shotId}' weather must be non-empty`, {
          track: trackName,
          shot_id: shotId,
        })
      );
    }
  }

  // 7. Independent All-Conditions Quality Gate (noon_clear & overcast — Anti-Dusk-Masking)
  if (isBaseShot && INDEPENDENT_REQUIRED_CONDITIONS.includes(conditionId)) {
    const condFailures = evaluateIndependentConditionShot(shot, shotId, conditionId, timeH, weather, trackName, strict);
    failures.push(...condFailures);
  }

  // 8. Screenshot SHA-256 and actual PNG file verification (existence + non-empty IHDR + exact SHA-256)
  const sha = String(shot.screenshot_sha256 ?? '').trim().toLowerCase();
  const imgShaAlias = String(shot.image_sha256 ?? '').trim().toLowerCase();
  let fileVerified = false;
  let pngDimensions = null;

  if (!isValidSha256Hex(sha)) {
    failures.push(
      makeFailure(
        'SCREENSHOT_SHA256_INVALID',
        'capture_integrity',
        `Shot '${shotId}' screenshot_sha256 is empty, zero, or invalid 64-hex ('${sha}')`,
        { track: trackName, shot_id: shotId }
      )
    );
  } else if (imgShaAlias && imgShaAlias !== sha) {
    failures.push(
      makeFailure(
        'SCREENSHOT_SHA256_MISMATCH',
        'capture_integrity',
        `Shot '${shotId}' screenshot_sha256 (${sha}) differs from image_sha256 (${imgShaAlias})`,
        { track: trackName, shot_id: shotId }
      )
    );
  } else {
    const candidates = [];
    for (const pField of [shot.screenshot_path, shot.image_path]) {
      if (typeof pField === 'string' && pField.trim()) {
        const p = pField.trim();
        candidates.push(path.isAbsolute(p) ? p : baseDir ? path.resolve(baseDir, p) : path.resolve(p));
      }
    }
    for (const fField of [shot.screenshot_filename, shot.image_filename]) {
      if (typeof fField === 'string' && fField.trim() && baseDir) {
        candidates.push(path.join(baseDir, fField.trim()));
      }
    }
    const existingPng = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
    const shouldVerifyDisk =
      verifyFilesMode === 'always' || (verifyFilesMode === 'auto' && candidates.length > 0);

    if (shouldVerifyDisk) {
      if (!existingPng) {
        failures.push(
          makeFailure(
            'SCREENSHOT_FILE_MISSING',
            'capture_integrity',
            `Shot '${shotId}' PNG file missing on disk (${candidates.join(' | ') || 'no image_path/screenshot_path provided'})`,
            { track: trackName, shot_id: shotId }
          )
        );
      } else {
        const pngRes = verifyPngArtifact(existingPng, sha, { requireDimensions: true });
        if (!pngRes.ok) {
          failures.push(
            makeFailure(pngRes.error_code || 'SCREENSHOT_SHA256_MISMATCH', 'capture_integrity', `Shot '${shotId}': ${pngRes.detail}`, {
              track: trackName,
              shot_id: shotId,
            })
          );
        } else {
          fileVerified = true;
          pngDimensions = [pngRes.width, pngRes.height];
        }
      }
    }
  }

  return {
    ok: failures.length === 0,
    shotId,
    baseCameraId,
    conditionId,
    normScalingTrack,
    scalingRatio,
    viewportKey: vpValid && intValid ? `${shot.viewport[0]}x${shot.viewport[1]}->${shot.internal_resolution[0]}x${shot.internal_resolution[1]}` : null,
    sha,
    fileVerified,
    pngDimensions,
    failures,
    warnings,
  };
}

function evaluateIndependentConditionShot(shot, shotId, conditionId, timeH, weather, trackName, strict) {
  const failures = [];
  const t = CONDITION_QUALITY_THRESHOLDS[conditionId];
  const resolvedLighting =
    shot.resolved_lighting && typeof shot.resolved_lighting === 'object' ? shot.resolved_lighting : {};
  const lightingPreset = String(
    resolvedLighting.lighting_preset ?? resolvedLighting.preset_id ?? shot.lighting_preset ?? ''
  ).trim();

  // Explicit fail flag always fails independently
  if (shot.independent_pass === false || shot.quality_passed === false || resolvedLighting.independent_pass === false) {
    failures.push(
      makeFailure(
        'CONDITION_EXPLICIT_FAIL',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' explicitly failed its independent condition check`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  // Anti-dusk-masking checks
  if (!lightingPreset) {
    failures.push(
      makeFailure(
        conditionId === 'noon_clear' ? 'NOON_CLEAR_INDEPENDENT_PASS_FAILED' : 'OVERCAST_INDEPENDENT_PASS_FAILED',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' must declare resolved_lighting.lighting_preset (cannot be empty)`,
        { track: trackName, shot_id: shotId }
      )
    );
  } else if (DUSK_OR_NIGHT_PRESET_RE.test(lightingPreset)) {
    failures.push(
      makeFailure(
        conditionId === 'noon_clear' ? 'NOON_DUSK_MASKING_FORBIDDEN' : 'OVERCAST_DUSK_MASKING_FORBIDDEN',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' used disallowed dusk/sunset/night lighting preset '${lightingPreset}'`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  if (resolvedLighting.v7_style_override_active === true || shot.v7_style_override_active === true) {
    failures.push(
      makeFailure(
        'CONDITION_STYLE_OVERRIDE_FORBIDDEN',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' had v7_style_override_active === true (dusk style hijacking forbidden)`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  // Time & weather band enforcement
  if (!Number.isFinite(timeH) || timeH < t.time_hours_min || timeH > t.time_hours_max) {
    failures.push(
      makeFailure(
        conditionId === 'noon_clear' ? 'NOON_CLEAR_INDEPENDENT_PASS_FAILED' : 'OVERCAST_INDEPENDENT_PASS_FAILED',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' time ${timeH}h is outside required band [${t.time_hours_min}, ${t.time_hours_max}]`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  if (weather !== t.required_weather) {
    failures.push(
      makeFailure(
        conditionId === 'noon_clear' ? 'NOON_CLEAR_INDEPENDENT_PASS_FAILED' : 'OVERCAST_INDEPENDENT_PASS_FAILED',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' requires weather '${t.required_weather}', got '${weather}'`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  if (conditionId === 'noon_clear') {
    const sunElev = firstFiniteNumber(resolvedLighting, ['sun_elevation_deg']);
    if (Number.isFinite(sunElev) && sunElev < t.sun_elevation_deg_min) {
      failures.push(
        makeFailure(
          'NOON_DUSK_MASKING_FORBIDDEN',
          'independent_condition_pass',
          `noon_clear shot '${shotId}' sun_elevation_deg ${sunElev} < ${t.sun_elevation_deg_min} deg (low-angle sun masking forbidden)`,
          { track: trackName, shot_id: shotId }
        )
      );
    }
    const sunEnergy = firstFiniteNumber(resolvedLighting, ['sun_energy']);
    if (Number.isFinite(sunEnergy) && sunEnergy < t.sun_energy_min) {
      failures.push(
        makeFailure(
          'NOON_CLEAR_INDEPENDENT_PASS_FAILED',
          'independent_condition_pass',
          `noon_clear shot '${shotId}' sun_energy ${sunEnergy} < ${t.sun_energy_min}`,
          { track: trackName, shot_id: shotId }
        )
      );
    }
    if (resolvedLighting.sun_shadow_enabled === false) {
      failures.push(
        makeFailure(
          'CONDITION_CONTACT_SHADOW_FAILED',
          'independent_condition_pass',
          `noon_clear shot '${shotId}' has sun_shadow_enabled === false`,
          { track: trackName, shot_id: shotId }
        )
      );
    }
  }

  // Contact shadows / AO grounding must not be disabled in resolved lighting
  if (resolvedLighting.contact_shadows_enabled === false || resolvedLighting.ssao_enabled === false) {
    failures.push(
      makeFailure(
        'CONDITION_CONTACT_SHADOW_FAILED',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' disabled contact shadows or SSAO grounding`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  // Streaming completeness check
  if (shot.streaming_readiness && shot.streaming_readiness.timed_out === true) {
    failures.push(
      makeFailure(
        'CONDITION_COMPLETENESS_FAILED',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' timed out waiting for streaming readiness (incomplete scene)`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  // Quantitative visual quality metrics (brightness, contrast, contact shadows, readability, completeness)
  const vm = extractShotVisualMetrics(shot);
  if (!vm) {
    if (strict) {
      failures.push(
        makeFailure(
          'CONDITION_METRICS_MISSING',
          'independent_condition_pass',
          `Strict mode requires explicit visual_metrics (brightness, contrast, contact_shadow_score, readability_score, completeness_score) on ${conditionId} shot '${shotId}'`,
          { track: trackName, shot_id: shotId }
        )
      );
    }
    return failures;
  }

  if (vm.passed === false || vm.independent_pass === false) {
    failures.push(
      makeFailure(
        'CONDITION_EXPLICIT_FAIL',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' visual_metrics reported passed=false`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const brightness = firstFiniteNumber(vm, ['brightness', 'mean_luma', 'mean_luminance']);
  if (Number.isFinite(brightness)) {
    if (brightness < t.brightness_min || brightness > t.brightness_max) {
      failures.push(
        makeFailure(
          'CONDITION_BRIGHTNESS_OUT_OF_RANGE',
          'independent_condition_pass',
          `${conditionId} shot '${shotId}' brightness ${brightness} outside [${t.brightness_min}, ${t.brightness_max}]`,
          { track: trackName, shot_id: shotId }
        )
      );
    }
  } else if (strict) {
    failures.push(
      makeFailure(
        'CONDITION_METRICS_MISSING',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' missing brightness/mean_luma metric`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const contrast = firstFiniteNumber(vm, ['contrast', 'luma_stddev', 'rms_contrast']);
  const contrastRatio = firstFiniteNumber(vm, ['contrast_ratio']);
  if (Number.isFinite(contrast) && contrast < t.contrast_min) {
    failures.push(
      makeFailure(
        'CONDITION_CONTRAST_BELOW_MIN',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' contrast ${contrast} < ${t.contrast_min}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  if (Number.isFinite(contrastRatio) && contrastRatio < t.contrast_ratio_min) {
    failures.push(
      makeFailure(
        'CONDITION_CONTRAST_BELOW_MIN',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' contrast_ratio ${contrastRatio} < ${t.contrast_ratio_min}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }
  if (strict && !Number.isFinite(contrast) && !Number.isFinite(contrastRatio)) {
    failures.push(
      makeFailure(
        'CONDITION_METRICS_MISSING',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' missing contrast/luma_stddev/contrast_ratio metric`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const blownOut = firstFiniteNumber(vm, ['blown_out_ratio', 'blown_out_pixel_ratio']);
  if (Number.isFinite(blownOut) && blownOut > t.blown_out_ratio_max) {
    failures.push(
      makeFailure(
        'CONDITION_HIGHLIGHT_BLOWOUT',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' blown_out_ratio ${blownOut} > ${t.blown_out_ratio_max}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const crushedBlack = firstFiniteNumber(vm, ['crushed_black_ratio', 'crushed_black_pixel_ratio']);
  if (Number.isFinite(crushedBlack) && crushedBlack > t.crushed_black_ratio_max) {
    failures.push(
      makeFailure(
        'CONDITION_CRUSHED_BLACKS',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' crushed_black_ratio ${crushedBlack} > ${t.crushed_black_ratio_max}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const contactShadowScore = firstFiniteNumber(vm, ['contact_shadow_score', 'contact_shadow_visibility', 'ao_grounding_score']);
  if (Number.isFinite(contactShadowScore)) {
    if (contactShadowScore < t.contact_shadow_score_min) {
      failures.push(
        makeFailure(
          'CONDITION_CONTACT_SHADOW_FAILED',
          'independent_condition_pass',
          `${conditionId} shot '${shotId}' contact_shadow_score ${contactShadowScore} < ${t.contact_shadow_score_min}`,
          { track: trackName, shot_id: shotId }
        )
      );
    }
  } else if (strict) {
    failures.push(
      makeFailure(
        'CONDITION_METRICS_MISSING',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' missing contact_shadow_score metric`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const readabilityScore = firstFiniteNumber(vm, ['readability_score', 'silhouette_readability']);
  if (Number.isFinite(readabilityScore)) {
    if (readabilityScore < t.readability_score_min) {
      failures.push(
        makeFailure(
          'CONDITION_READABILITY_FAILED',
          'independent_condition_pass',
          `${conditionId} shot '${shotId}' readability_score ${readabilityScore} < ${t.readability_score_min}`,
          { track: trackName, shot_id: shotId }
        )
      );
    }
  } else if (strict) {
    failures.push(
      makeFailure(
        'CONDITION_METRICS_MISSING',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' missing readability_score metric`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const matSepScore = firstFiniteNumber(vm, ['material_separation_score']);
  if (Number.isFinite(matSepScore) && matSepScore < t.material_separation_min) {
    failures.push(
      makeFailure(
        'CONDITION_READABILITY_FAILED',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' material_separation_score ${matSepScore} < ${t.material_separation_min}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const completenessScore = firstFiniteNumber(vm, ['completeness_score', 'scene_completeness']);
  if (Number.isFinite(completenessScore)) {
    if (completenessScore < t.completeness_score_min) {
      failures.push(
        makeFailure(
          'CONDITION_COMPLETENESS_FAILED',
          'independent_condition_pass',
          `${conditionId} shot '${shotId}' completeness_score ${completenessScore} < ${t.completeness_score_min}`,
          { track: trackName, shot_id: shotId }
        )
      );
    }
  } else if (strict) {
    failures.push(
      makeFailure(
        'CONDITION_METRICS_MISSING',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' missing completeness_score metric`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  const voidRatio = firstFiniteNumber(vm, ['void_pixel_ratio', 'missing_tile_ratio']);
  if (Number.isFinite(voidRatio) && voidRatio > t.void_pixel_ratio_max) {
    failures.push(
      makeFailure(
        'CONDITION_COMPLETENESS_FAILED',
        'independent_condition_pass',
        `${conditionId} shot '${shotId}' void_pixel_ratio ${voidRatio} > ${t.void_pixel_ratio_max}`,
        { track: trackName, shot_id: shotId }
      )
    );
  }

  return failures;
}

function validateMovingCameraSequences(receiptObj, trackName) {
  const failures = [];
  const rawSeqs = receiptObj.moving_camera_sequences ?? receiptObj.moving_camera ?? [];
  const sequences = Array.isArray(rawSeqs) ? rawSeqs : rawSeqs && typeof rawSeqs === 'object' ? [rawSeqs] : [];

  if (sequences.length < MOVING_CAMERA_THRESHOLDS.min_sequences) {
    failures.push(
      makeFailure(
        'MISSING_MOVING_CAMERA_COVERAGE',
        'moving_camera',
        `Track '${trackName}' missing required moving-camera traversal sequence telemetry (need >= ${MOVING_CAMERA_THRESHOLDS.min_sequences})`,
        { track: trackName }
      )
    );
    return {
      ok: false,
      sequence_count: 0,
      verified_count: 0,
      failures,
    };
  }

  let verifiedCount = 0;
  for (let i = 0; i < sequences.length; i += 1) {
    const seq = sequences[i];
    const seqId = String(seq?.sequence_id || seq?.id || `moving_seq_${i + 1}`);
    const seqFailures = [];

    if (!seq || typeof seq !== 'object') {
      seqFailures.push(
        makeFailure('MOVING_CAMERA_TELEMETRY_MISSING', 'moving_camera', `Moving-camera entry #${i + 1} is not an object`, {
          track: trackName,
          shot_id: seqId,
        })
      );
      failures.push(...seqFailures);
      continue;
    }

    // Track separation check on moving-camera sequence
    const seqRawMode = String(seq.scaling_mode ?? seq.tour_profile ?? '').trim();
    if (seqRawMode) {
      const seqNormTrack = normalizeTrackName(seqRawMode);
      if (!seqNormTrack || seqNormTrack !== trackName) {
        seqFailures.push(
          makeFailure(
            'MIXED_SCALING_TRACK',
            'track_separation',
            `Moving-camera sequence '${seqId}' declares scaling_mode '${seqRawMode}' inside Track '${trackName}'`,
            { track: trackName, shot_id: seqId }
          )
        );
      }
    }

    // Native GPU provenance check on moving-camera sequence
    const seqGpu = inspectNativeGpuProvenance(
      {
        ...receiptObj,
        ...seq,
        device: seq.device ?? seq.gpu_device ?? receiptObj.device ?? receiptObj.gpu_device,
        driver: seq.driver ?? seq.rendering_driver ?? receiptObj.driver ?? receiptObj.rendering_driver,
        renderer: seq.renderer ?? seq.rendering_method ?? receiptObj.renderer ?? receiptObj.rendering_method,
        graphics_api: seq.graphics_api ?? receiptObj.graphics_api,
        display_server: seq.display_server ?? receiptObj.display_server,
        proof_backend: seq.proof_backend ?? receiptObj.proof_backend,
        native_godot_forward_plus: seq.native_godot_forward_plus ?? receiptObj.native_godot_forward_plus,
        is_native_gpu_verified: seq.is_native_gpu_verified ?? receiptObj.is_native_gpu_verified,
        is_mock_test: seq.is_mock_test === true || receiptObj.is_mock_test === true,
        is_cpu_replay: seq.is_cpu_replay === true || receiptObj.is_cpu_replay === true,
      },
      { requireGraphicsApi: true, requireVerifiedFlag: true, requireDisplayServer: true }
    );
    if (!seqGpu.valid) {
      seqFailures.push(
        makeFailure(
          'FAKE_OR_NON_GPU_RECEIPT',
          'native_gpu_honesty',
          `Moving-camera sequence '${seqId}' failed native GPU provenance check: ${seqGpu.reasons.join(', ')}`,
          { track: trackName, shot_id: seqId }
        )
      );
    }

    const frames = firstFiniteNumber(seq, ['frames_captured', 'frame_count', 'frames']);
    if (!Number.isFinite(frames) || frames < MOVING_CAMERA_THRESHOLDS.min_frames_per_sequence) {
      seqFailures.push(
        makeFailure(
          'MOVING_CAMERA_FRAMES_INSUFFICIENT',
          'moving_camera',
          `Moving-camera sequence '${seqId}' captured ${frames} frames (need >= ${MOVING_CAMERA_THRESHOLDS.min_frames_per_sequence})`,
          { track: trackName, shot_id: seqId }
        )
      );
    }

    const flickerCount = firstFiniteNumber(seq, ['flicker_count', 'flicker_frames', 'blank_frame_count']);
    const flickerRate = firstFiniteNumber(seq, ['flicker_rate']);
    if (!Number.isFinite(flickerCount) && !Number.isFinite(flickerRate)) {
      seqFailures.push(
        makeFailure(
          'MOVING_CAMERA_TELEMETRY_MISSING',
          'moving_camera',
          `Moving-camera sequence '${seqId}' missing flicker_count/flicker_frames telemetry`,
          { track: trackName, shot_id: seqId }
        )
      );
    } else {
      if (Number.isFinite(flickerCount) && (flickerCount < 0 || flickerCount > MOVING_CAMERA_THRESHOLDS.max_flicker_count)) {
        seqFailures.push(
          makeFailure(
            'MOVING_CAMERA_FLICKER_EXCEEDED',
            'moving_camera',
            `Moving-camera sequence '${seqId}' flicker_count=${flickerCount} exceeds max ${MOVING_CAMERA_THRESHOLDS.max_flicker_count}`,
            { track: trackName, shot_id: seqId }
          )
        );
      }
      if (Number.isFinite(flickerRate) && (flickerRate < 0 || flickerRate > MOVING_CAMERA_THRESHOLDS.max_flicker_rate)) {
        seqFailures.push(
          makeFailure(
            'MOVING_CAMERA_FLICKER_EXCEEDED',
            'moving_camera',
            `Moving-camera sequence '${seqId}' flicker_rate=${flickerRate} exceeds max ${MOVING_CAMERA_THRESHOLDS.max_flicker_rate}`,
            { track: trackName, shot_id: seqId }
          )
        );
      }
    }

    const lodPopCount = firstFiniteNumber(seq, ['lod_pop_count', 'lod_pops']);
    if (!Number.isFinite(lodPopCount)) {
      seqFailures.push(
        makeFailure(
          'MOVING_CAMERA_TELEMETRY_MISSING',
          'moving_camera',
          `Moving-camera sequence '${seqId}' missing lod_pop_count telemetry`,
          { track: trackName, shot_id: seqId }
        )
      );
    } else if (lodPopCount < 0 || lodPopCount > MOVING_CAMERA_THRESHOLDS.max_lod_pop_count) {
      seqFailures.push(
        makeFailure(
          'MOVING_CAMERA_LOD_POP_EXCEEDED',
          'moving_camera',
          `Moving-camera sequence '${seqId}' lod_pop_count=${lodPopCount} exceeds max ${MOVING_CAMERA_THRESHOLDS.max_lod_pop_count}`,
          { track: trackName, shot_id: seqId }
        )
      );
    }

    const ghosting = firstFiniteNumber(seq, ['temporal_ghosting_score', 'ghosting_score', 'temporal_ghosting']);
    if (!Number.isFinite(ghosting)) {
      seqFailures.push(
        makeFailure(
          'MOVING_CAMERA_TELEMETRY_MISSING',
          'moving_camera',
          `Moving-camera sequence '${seqId}' missing temporal_ghosting_score telemetry`,
          { track: trackName, shot_id: seqId }
        )
      );
    } else if (ghosting < 0 || ghosting > MOVING_CAMERA_THRESHOLDS.max_temporal_ghosting_score) {
      seqFailures.push(
        makeFailure(
          'MOVING_CAMERA_GHOSTING_EXCEEDED',
          'moving_camera',
          `Moving-camera sequence '${seqId}' temporal_ghosting_score=${ghosting} exceeds max ${MOVING_CAMERA_THRESHOLDS.max_temporal_ghosting_score}`,
          { track: trackName, shot_id: seqId }
        )
      );
    }

    const seamPx = firstFiniteNumber(seq, ['horizon_seam_p95_px', 'horizon_seam_max_px', 'horizon_seam_error_px']);
    const seamCont = firstFiniteNumber(seq, ['horizon_seam_continuity']);
    if (!Number.isFinite(seamPx) && !Number.isFinite(seamCont) && typeof seq.horizon_seam_continuous !== 'boolean') {
      seqFailures.push(
        makeFailure(
          'MOVING_CAMERA_TELEMETRY_MISSING',
          'moving_camera',
          `Moving-camera sequence '${seqId}' missing horizon seam continuity telemetry (horizon_seam_p95_px / horizon_seam_continuity)`,
          { track: trackName, shot_id: seqId }
        )
      );
    } else {
      if (Number.isFinite(seamPx) && (seamPx < 0 || seamPx > MOVING_CAMERA_THRESHOLDS.max_horizon_seam_px)) {
        seqFailures.push(
          makeFailure(
            'MOVING_CAMERA_HORIZON_SEAM_EXCEEDED',
            'moving_camera',
            `Moving-camera sequence '${seqId}' horizon_seam_px=${seamPx} exceeds max ${MOVING_CAMERA_THRESHOLDS.max_horizon_seam_px} px`,
            { track: trackName, shot_id: seqId }
          )
        );
      }
      if (Number.isFinite(seamCont) && seamCont < MOVING_CAMERA_THRESHOLDS.min_horizon_seam_continuity) {
        seqFailures.push(
          makeFailure(
            'MOVING_CAMERA_HORIZON_SEAM_EXCEEDED',
            'moving_camera',
            `Moving-camera sequence '${seqId}' horizon_seam_continuity=${seamCont} < ${MOVING_CAMERA_THRESHOLDS.min_horizon_seam_continuity}`,
            { track: trackName, shot_id: seqId }
          )
        );
      }
      if (seq.horizon_seam_continuous === false) {
        seqFailures.push(
          makeFailure(
            'MOVING_CAMERA_HORIZON_SEAM_EXCEEDED',
            'moving_camera',
            `Moving-camera sequence '${seqId}' reported horizon_seam_continuous === false`,
            { track: trackName, shot_id: seqId }
          )
        );
      }
    }

    if (seqFailures.length === 0) {
      verifiedCount += 1;
    } else {
      failures.push(...seqFailures);
    }
  }

  return {
    ok: failures.length === 0 && verifiedCount >= MOVING_CAMERA_THRESHOLDS.min_sequences,
    sequence_count: sequences.length,
    verified_count: verifiedCount,
    failures,
  };
}

export function validateTrackReceipt(trackReceipt, options = {}) {
  const {
    expectedTrack,
    manifest,
    baseDir = '',
    receiptPath = null,
    verifyFilesMode = 'auto',
    strict = false,
    baseOnly = false,
  } = options;

  const failures = [];
  const warnings = [];

  if (!trackReceipt || typeof trackReceipt !== 'object') {
    const missingCode = 'RECEIPTS_NOT_FOUND';
    failures.push(
      makeFailure(missingCode, 'input', `Receipt payload for track '${expectedTrack || 'unknown'}' is missing or not an object`, {
        track: expectedTrack || null,
      })
    );
    return {
      ok: false,
      track: expectedTrack || null,
      raw_profile: null,
      receipt_path: receiptPath,
      base_shots_expected: 72,
      base_shots_present: 0,
      base_shots_verified: 0,
      all_72_base_shots_verified: false,
      noon_clear_independent_pass: false,
      overcast_independent_pass: false,
      condition_results: {},
      specialty_coverage: {
        ok: false,
        landforms_covered: [],
        landforms_missing: [...REQUIRED_LANDFORM_FAMILIES],
        capitals_covered: [],
        capitals_missing: [...REQUIRED_CAPITALS],
        domains_covered: [],
        domains_missing: [...REQUIRED_SPECIALTY_DOMAINS],
      },
      moving_camera: { ok: false, sequence_count: 0, verified_count: 0 },
      files_verified_count: 0,
      failures,
      warnings,
    };
  }

  const rawProfile = String(trackReceipt.tour_profile ?? trackReceipt.scaling_mode ?? '').trim();
  const normalizedDeclaredTrack = normalizeTrackName(rawProfile);
  const trackName = expectedTrack || normalizedDeclaredTrack;

  if (!trackName) {
    failures.push(
      makeFailure(
        'TRACK_PROFILE_MISMATCH',
        'track_separation',
        `Receipt must declare tour_profile or scaling_mode as 'native_1080p', 'default_scaling', or 'default_player_scaling' (got '${rawProfile}')`
      )
    );
  } else if (rawProfile && normalizedDeclaredTrack !== trackName) {
    failures.push(
      makeFailure(
        'TRACK_PROFILE_MISMATCH',
        'track_separation',
        `Expected track '${trackName}', but receipt declared profile '${rawProfile}'`,
        { track: trackName }
      )
    );
  }

  // Top-level completion & GPU honesty guard
  if (trackReceipt.ok !== true || String(trackReceipt.status ?? '') !== 'completed') {
    failures.push(
      makeFailure(
        'TOUR_NOT_COMPLETED',
        'tour_status',
        `Track '${trackName}' receipt must have ok===true and status==='completed' (got ok=${trackReceipt.ok}, status='${trackReceipt.status}')`,
        { track: trackName }
      )
    );
  }

  const topGpu = inspectNativeGpuProvenance(trackReceipt, {
    requireGraphicsApi: true,
    requireVerifiedFlag: true,
    requireDisplayServer: true,
  });
  if (!topGpu.valid) {
    failures.push(
      makeFailure(
        'FAKE_OR_NON_GPU_RECEIPT',
        'native_gpu_honesty',
        `Track '${trackName}' top-level receipt failed native GPU provenance guard: ${topGpu.reasons.join(', ')}`,
        { track: trackName }
      )
    );
  }

  const cameraMap = new Map((manifest.cameras || []).map((c) => [c.id, c]));
  const conditionMap = new Map((manifest.conditions || []).map((c) => [c.id, c]));
  const cameraOrder = manifest.camera_order || (manifest.cameras || []).map((c) => c.id);
  const conditionOrder = manifest.condition_order || (manifest.conditions || []).map((c) => c.id);
  const expectedBaseTotal = cameraOrder.length * conditionOrder.length;
  const expectedWorldSeed = Number(manifest.world_seed || 0) || null;

  // Partition base captures vs specialty shots
  const rawCaptures = Array.isArray(trackReceipt.captures) ? trackReceipt.captures : [];
  const baseCaptures = [];
  const inlineSpecialty = [];
  for (const cap of rawCaptures) {
    if (cap && typeof cap === 'object' && String(cap.shot_kind ?? '').toLowerCase() === 'specialty') {
      inlineSpecialty.push(cap);
    } else {
      baseCaptures.push(cap);
    }
  }
  const explicitSpecialty = Array.isArray(trackReceipt.specialty_shots)
    ? trackReceipt.specialty_shots
    : Array.isArray(trackReceipt.regional_specialty_shots)
      ? trackReceipt.regional_specialty_shots
      : [];
  const allSpecialtyShots = [...explicitSpecialty, ...inlineSpecialty];

  const seenPairs = new Map();
  const verifiedPairs = new Set();
  const seenTracksInShots = new Set();
  const seenScalingRegimes = new Set();
  const uniqueBaseShas = new Set();
  const conditionCounts = Object.fromEntries(conditionOrder.map((c) => [c, { expected: cameraOrder.length, present: 0, verified: 0, failed_shots: [] }]));

  const coveredLandforms = new Set();
  const coveredCapitals = new Set();
  const coveredDomains = new Set();
  let filesVerifiedCount = 0;

  function recordCoverageTags(shotObj) {
    for (const lf of [
      ...collectStringValues(shotObj.landform_family),
      ...collectStringValues(shotObj.landform_families),
      ...collectStringValues(shotObj.coverage_tags?.landform_family),
      ...collectStringValues(shotObj.coverage_tags?.landform_families),
    ]) {
      if (REQUIRED_LANDFORM_FAMILIES.includes(lf)) {
        coveredLandforms.add(lf);
      }
    }
    const regionStr = String(shotObj.region ?? '').trim().toLowerCase();
    for (const cap of [
      ...collectStringValues(shotObj.capital_id),
      ...collectStringValues(shotObj.capital),
      ...collectStringValues(shotObj.capitals),
      ...collectStringValues(shotObj.coverage_tags?.capital_id),
      ...(regionStr ? [regionStr.split(':')[0]] : []),
    ]) {
      if (REQUIRED_CAPITALS.includes(cap)) {
        coveredCapitals.add(cap);
      }
    }
    for (const dom of [
      ...collectStringValues(shotObj.specialty_domain),
      ...collectStringValues(shotObj.specialty_domains),
      ...collectStringValues(shotObj.specialty_type),
      ...collectStringValues(shotObj.specialty_kind),
      ...collectStringValues(shotObj.coverage_tags?.specialty_domain),
    ]) {
      if (REQUIRED_SPECIALTY_DOMAINS.includes(dom)) {
        coveredDomains.add(dom);
      }
    }
  }

  // Validate all base shots
  for (const shot of baseCaptures) {
    const res = validateShotRecord(shot, {
      parentReceipt: trackReceipt,
      baseDir,
      trackName,
      expectedWorldSeed,
      cameraMap,
      conditionMap,
      verifyFilesMode,
      strict,
      isBaseShot: true,
    });

    failures.push(...res.failures);
    warnings.push(...res.warnings);
    if (res.normScalingTrack) seenTracksInShots.add(res.normScalingTrack);
    if (res.scalingRatio !== null) {
      seenScalingRegimes.add(res.scalingRatio < 0.999 ? 'scaled' : 'unscaled_1to1');
    }
    if (res.sha && isValidSha256Hex(res.sha)) uniqueBaseShas.add(res.sha);
    if (res.fileVerified) filesVerifiedCount += 1;

    if (res.baseCameraId && res.conditionId) {
      const pairKey = `${res.baseCameraId}__${res.conditionId}`;
      if (seenPairs.has(pairKey)) {
        failures.push(
          makeFailure('DUPLICATE_BASE_SHOT', 'coverage', `Duplicate base shot detected for '${pairKey}'`, {
            track: trackName,
            shot_id: pairKey,
          })
        );
      } else {
        seenPairs.set(pairKey, res);
        if (conditionCounts[res.conditionId]) {
          conditionCounts[res.conditionId].present += 1;
        }
      }
      if (res.ok) {
        verifiedPairs.add(pairKey);
        if (conditionCounts[res.conditionId]) {
          conditionCounts[res.conditionId].verified += 1;
        }
        recordCoverageTags(shot);
      } else if (conditionCounts[res.conditionId]) {
        conditionCounts[res.conditionId].failed_shots.push(pairKey);
      }
    }
  }

  // Validate all regional specialty shots
  let specialtyVerifiedCount = 0;
  const requireExtended = strict || !baseOnly;
  for (const specShot of allSpecialtyShots) {
    const res = validateShotRecord(specShot, {
      parentReceipt: trackReceipt,
      baseDir,
      trackName,
      expectedWorldSeed,
      cameraMap,
      conditionMap,
      verifyFilesMode,
      strict,
      isBaseShot: false,
    });
    failures.push(...res.failures);
    warnings.push(...res.warnings);
    if (res.normScalingTrack) seenTracksInShots.add(res.normScalingTrack);
    if (res.scalingRatio !== null) {
      seenScalingRegimes.add(res.scalingRatio < 0.999 ? 'scaled' : 'unscaled_1to1');
    }
    if (res.fileVerified) filesVerifiedCount += 1;
    if (res.ok) {
      specialtyVerifiedCount += 1;
      recordCoverageTags(specShot);
    }
  }

  // Track mixing guard: forbid mixing native_1080p with default_scaling OR mixing scaled & unscaled ratios within one track
  if (seenTracksInShots.size > 1) {
    failures.push(
      makeFailure(
        'MIXED_SCALING_TRACK',
        'track_separation',
        `Track '${trackName}' mixes multiple scaling tracks inside one receipt: ${Array.from(seenTracksInShots).sort().join(', ')}`,
        { track: trackName }
      )
    );
  }
  if (seenScalingRegimes.size > 1) {
    failures.push(
      makeFailure(
        'MIXED_SCALING_TRACK',
        'track_separation',
        `Track '${trackName}' mixes unscaled 1:1 shots and downscaled shots inside the same track`,
        { track: trackName }
      )
    );
  }

  // 72 base shot completeness check
  const missingShots = [];
  for (const camId of cameraOrder) {
    for (const condId of conditionOrder) {
      const pairKey = `${camId}__${condId}`;
      if (!seenPairs.has(pairKey)) {
        missingShots.push(pairKey);
      }
    }
  }
  if (missingShots.length > 0) {
    failures.push(
      makeFailure(
        'MISSING_BASE_SHOTS',
        'coverage',
        `Track '${trackName}' missing ${missingShots.length}/${expectedBaseTotal} base shots (sample: ${missingShots.slice(0, 8).join(', ')})`,
        { track: trackName }
      )
    );
  }

  // Stale swapchain check
  if (baseCaptures.length >= 2 && uniqueBaseShas.size <= 1) {
    failures.push(
      makeFailure(
        'STALE_SWAPCHAIN_IDENTICAL_HASHES',
        'capture_integrity',
        `Track '${trackName}' produced identical screenshot_sha256 across all ${baseCaptures.length} base shots`,
        { track: trackName }
      )
    );
  }

  // Condition-level independent pass evaluation (noon_clear & overcast)
  const conditionSummaries = trackReceipt.condition_summaries ?? trackReceipt.condition_gates ?? {};
  const noonSummaryExplicitFail =
    conditionSummaries?.noon_clear?.passed === false || conditionSummaries?.noon_clear?.independent_pass === false;
  const overcastSummaryExplicitFail =
    conditionSummaries?.overcast?.passed === false || conditionSummaries?.overcast?.independent_pass === false;

  const noonClearIndependentPass =
    !noonSummaryExplicitFail &&
    conditionCounts.noon_clear &&
    conditionCounts.noon_clear.expected === 12 &&
    conditionCounts.noon_clear.verified === 12;

  const overcastIndependentPass =
    !overcastSummaryExplicitFail &&
    conditionCounts.overcast &&
    conditionCounts.overcast.expected === 12 &&
    conditionCounts.overcast.verified === 12;

  if (!noonClearIndependentPass) {
    failures.push(
      makeFailure(
        'NOON_CLEAR_INDEPENDENT_PASS_FAILED',
        'independent_condition_pass',
        `Track '${trackName}' failed mandatory independent noon_clear gate (${conditionCounts.noon_clear?.verified ?? 0}/${conditionCounts.noon_clear?.expected ?? 12} stations verified; dusk/night cannot mask noon_clear failure)`,
        { track: trackName }
      )
    );
  }
  if (!overcastIndependentPass) {
    failures.push(
      makeFailure(
        'OVERCAST_INDEPENDENT_PASS_FAILED',
        'independent_condition_pass',
        `Track '${trackName}' failed mandatory independent overcast gate (${conditionCounts.overcast?.verified ?? 0}/${conditionCounts.overcast?.expected ?? 12} stations verified; dusk/night cannot mask overcast failure)`,
        { track: trackName }
      )
    );
  }

  // Regional specialty coverage (7 landforms, 5 capitals, 4 specialty domains)
  const missingLandforms = REQUIRED_LANDFORM_FAMILIES.filter((f) => !coveredLandforms.has(f));
  const missingCapitals = REQUIRED_CAPITALS.filter((c) => !coveredCapitals.has(c));
  const missingDomains = REQUIRED_SPECIALTY_DOMAINS.filter((d) => !coveredDomains.has(d));

  if (requireExtended) {
    if (missingLandforms.length > 0) {
      failures.push(
        makeFailure(
          'MISSING_LANDFORM_FAMILY_COVERAGE',
          'regional_specialty',
          `Track '${trackName}' missing verified coverage for landform families (${missingLandforms.length}/7): ${missingLandforms.join(', ')}`,
          { track: trackName }
        )
      );
    }
    if (missingCapitals.length > 0) {
      failures.push(
        makeFailure(
          'MISSING_CAPITAL_COVERAGE',
          'regional_specialty',
          `Track '${trackName}' missing verified coverage for capitals (${missingCapitals.length}/5): ${missingCapitals.join(', ')}`,
          { track: trackName }
        )
      );
    }
    if (missingDomains.length > 0) {
      failures.push(
        makeFailure(
          'MISSING_SPECIALTY_DOMAIN_COVERAGE',
          'regional_specialty',
          `Track '${trackName}' missing verified specialty domain shots (${missingDomains.length}/4): ${missingDomains.join(', ')}`,
          { track: trackName }
        )
      );
    }
  }

  const specialtyOk =
    !requireExtended ||
    (missingLandforms.length === 0 && missingCapitals.length === 0 && missingDomains.length === 0);

  // Moving-camera sequence telemetry
  let movingCameraRes = { ok: true, sequence_count: 0, verified_count: 0, failures: [] };
  if (requireExtended || trackReceipt.moving_camera_sequences || trackReceipt.moving_camera) {
    movingCameraRes = validateMovingCameraSequences(trackReceipt, trackName);
    failures.push(...movingCameraRes.failures);
  }

  const all72Verified =
    verifiedPairs.size === expectedBaseTotal &&
    missingShots.length === 0 &&
    baseCaptures.length === expectedBaseTotal;

  const ok =
    failures.length === 0 &&
    all72Verified &&
    noonClearIndependentPass &&
    overcastIndependentPass &&
    specialtyOk &&
    movingCameraRes.ok;

  return {
    ok,
    track: trackName,
    raw_profile: rawProfile || null,
    receipt_path: receiptPath,
    device: trackReceipt.device ?? trackReceipt.gpu_device ?? null,
    driver: trackReceipt.driver ?? trackReceipt.rendering_driver ?? null,
    renderer: trackReceipt.renderer ?? trackReceipt.rendering_method ?? null,
    graphics_api: trackReceipt.graphics_api ?? null,
    base_shots_expected: expectedBaseTotal,
    base_shots_present: baseCaptures.length,
    base_shots_verified: verifiedPairs.size,
    all_72_base_shots_verified: all72Verified,
    missing_base_shots: missingShots,
    unique_base_png_hashes: uniqueBaseShas.size,
    noon_clear_independent_pass: noonClearIndependentPass,
    overcast_independent_pass: overcastIndependentPass,
    condition_results: conditionCounts,
    specialty_coverage: {
      ok: specialtyOk,
      specialty_shots_present: allSpecialtyShots.length,
      specialty_shots_verified: specialtyVerifiedCount,
      landforms_covered: Array.from(coveredLandforms).sort(),
      landforms_missing: missingLandforms,
      capitals_covered: Array.from(coveredCapitals).sort(),
      capitals_missing: missingCapitals,
      domains_covered: Array.from(coveredDomains).sort(),
      domains_missing: missingDomains,
    },
    moving_camera: {
      ok: movingCameraRes.ok,
      sequence_count: movingCameraRes.sequence_count,
      verified_count: movingCameraRes.verified_count,
    },
    files_verified_count: filesVerifiedCount,
    failures,
    warnings,
  };
}

function loadTrackReceiptFromPath(targetPath) {
  const abs = path.resolve(targetPath);
  if (!fs.existsSync(abs)) {
    return {
      ok: false,
      receiptPath: abs,
      baseDir: path.dirname(abs),
      data: null,
      error: `Path does not exist: ${abs}`,
    };
  }
  const st = fs.statSync(abs);
  const jsonPath = st.isDirectory() ? path.join(abs, 'tour_receipt.json') : abs;
  const baseDir = st.isDirectory() ? abs : path.dirname(abs);
  if (!fs.existsSync(jsonPath) || !fs.statSync(jsonPath).isFile()) {
    return {
      ok: false,
      receiptPath: jsonPath,
      baseDir,
      data: null,
      error: `Receipt JSON not found at ${jsonPath}`,
    };
  }
  const parsed = readJsonSafe(jsonPath);
  if (!parsed.ok) {
    return {
      ok: false,
      receiptPath: jsonPath,
      baseDir,
      data: null,
      error: `Invalid JSON in ${jsonPath}: ${parsed.error}`,
    };
  }
  return { ok: true, receiptPath: jsonPath, baseDir, data: parsed.data, error: null };
}

function resolveReceiptBundle(options) {
  const trackEntries = new Map();
  const failures = [];

  const registerTrackFromPath = (trackName, rawPath) => {
    const loaded = loadTrackReceiptFromPath(rawPath);
    if (!loaded.ok) {
      failures.push(
        makeFailure(
          loaded.error.startsWith('Invalid JSON') ? 'RECEIPTS_INVALID_JSON' : 'RECEIPTS_NOT_FOUND',
          'input',
          loaded.error,
          { track: trackName }
        )
      );
      return;
    }
    trackEntries.set(trackName, {
      data: loaded.data,
      baseDir: loaded.baseDir,
      receiptPath: loaded.receiptPath,
    });
  };

  if (options.nativeReceiptObject) {
    trackEntries.set(TRACK_NATIVE_1080P, {
      data: options.nativeReceiptObject,
      baseDir: options.nativeBaseDir ? path.resolve(options.nativeBaseDir) : '',
      receiptPath: options.nativeReceiptsPath ? path.resolve(options.nativeReceiptsPath) : null,
    });
  } else if (options.nativeReceiptsPath) {
    registerTrackFromPath(TRACK_NATIVE_1080P, options.nativeReceiptsPath);
  }

  if (options.scalingReceiptObject) {
    trackEntries.set(TRACK_DEFAULT_SCALING, {
      data: options.scalingReceiptObject,
      baseDir: options.scalingBaseDir ? path.resolve(options.scalingBaseDir) : '',
      receiptPath: options.scalingReceiptsPath ? path.resolve(options.scalingReceiptsPath) : null,
    });
  } else if (options.scalingReceiptsPath) {
    registerTrackFromPath(TRACK_DEFAULT_SCALING, options.scalingReceiptsPath);
  }

  if (options.bundleObject && typeof options.bundleObject === 'object') {
    const b = options.bundleObject;
    const baseDir = options.baseDir ? path.resolve(options.baseDir) : '';
    const tracksObj = b.tracks && typeof b.tracks === 'object' ? b.tracks : b;
    const hasNativeKey = Object.prototype.hasOwnProperty.call(tracksObj, TRACK_NATIVE_1080P);
    const hasScalingKey =
      Object.prototype.hasOwnProperty.call(tracksObj, TRACK_DEFAULT_SCALING) ||
      Object.prototype.hasOwnProperty.call(tracksObj, 'default_player_scaling');

    if (hasNativeKey || hasScalingKey) {
      if (hasNativeKey) {
        const val = tracksObj[TRACK_NATIVE_1080P];
        if (typeof val === 'string') {
          registerTrackFromPath(TRACK_NATIVE_1080P, path.resolve(baseDir, val));
        } else {
          trackEntries.set(TRACK_NATIVE_1080P, { data: val, baseDir, receiptPath: null });
        }
      }
      if (hasScalingKey) {
        const val = tracksObj[TRACK_DEFAULT_SCALING] ?? tracksObj.default_player_scaling;
        if (typeof val === 'string') {
          registerTrackFromPath(TRACK_DEFAULT_SCALING, path.resolve(baseDir, val));
        } else {
          trackEntries.set(TRACK_DEFAULT_SCALING, { data: val, baseDir, receiptPath: null });
        }
      }
    } else {
      const trackName =
        normalizeTrackName(options.track || b.tour_profile || b.scaling_mode) || TRACK_NATIVE_1080P;
      trackEntries.set(trackName, { data: b, baseDir, receiptPath: null });
    }
  } else if (options.receiptsPath) {
    const abs = path.resolve(options.receiptsPath);
    if (!fs.existsSync(abs)) {
      failures.push(makeFailure('RECEIPTS_NOT_FOUND', 'input', `Receipts path does not exist: ${abs}`));
      return { trackEntries, failures };
    }
    const st = fs.statSync(abs);
    if (st.isDirectory()) {
      const nativeSub = path.join(abs, 'native_1080p');
      const scalingSubA = path.join(abs, 'default_scaling');
      const scalingSubB = path.join(abs, 'default_player_scaling');
      const directTourReceipt = path.join(abs, 'tour_receipt.json');
      const bundleJson = path.join(abs, 'delivery_visual_bundle.json');

      const hasNativeSub = fs.existsSync(nativeSub) && fs.statSync(nativeSub).isDirectory();
      const hasScalingSubA = fs.existsSync(scalingSubA) && fs.statSync(scalingSubA).isDirectory();
      const hasScalingSubB = fs.existsSync(scalingSubB) && fs.statSync(scalingSubB).isDirectory();

      if (hasNativeSub || hasScalingSubA || hasScalingSubB) {
        if (hasNativeSub) registerTrackFromPath(TRACK_NATIVE_1080P, nativeSub);
        if (hasScalingSubA) registerTrackFromPath(TRACK_DEFAULT_SCALING, scalingSubA);
        else if (hasScalingSubB) registerTrackFromPath(TRACK_DEFAULT_SCALING, scalingSubB);
      } else if (fs.existsSync(bundleJson)) {
        return resolveReceiptBundle({ ...options, receiptsPath: bundleJson });
      } else if (fs.existsSync(directTourReceipt)) {
        const loaded = loadTrackReceiptFromPath(directTourReceipt);
        if (!loaded.ok) {
          failures.push(makeFailure('RECEIPTS_INVALID_JSON', 'input', loaded.error));
        } else {
          const trackName =
            normalizeTrackName(options.track || loaded.data.tour_profile || loaded.data.scaling_mode) ||
            TRACK_NATIVE_1080P;
          trackEntries.set(trackName, {
            data: loaded.data,
            baseDir: loaded.baseDir,
            receiptPath: loaded.receiptPath,
          });
        }
      } else {
        failures.push(
          makeFailure(
            'RECEIPTS_NOT_FOUND',
            'input',
            `Directory '${abs}' contains neither track subdirectories (native_1080p/, default_scaling/, default_player_scaling/) nor tour_receipt.json`
          )
        );
      }
    } else {
      const parsed = readJsonSafe(abs);
      if (!parsed.ok || !parsed.data || typeof parsed.data !== 'object') {
        failures.push(
          makeFailure('RECEIPTS_INVALID_JSON', 'input', `Failed to parse receipts file ${abs}: ${parsed.error || 'not an object'}`)
        );
        return { trackEntries, failures };
      }
      const doc = parsed.data;
      const baseDir = path.dirname(abs);
      const tracksObj = doc.tracks && typeof doc.tracks === 'object' ? doc.tracks : doc;
      const hasNativeKey = Object.prototype.hasOwnProperty.call(tracksObj, TRACK_NATIVE_1080P);
      const hasScalingKey =
        Object.prototype.hasOwnProperty.call(tracksObj, TRACK_DEFAULT_SCALING) ||
        Object.prototype.hasOwnProperty.call(tracksObj, 'default_player_scaling');

      if (hasNativeKey || hasScalingKey) {
        if (hasNativeKey) {
          const val = tracksObj[TRACK_NATIVE_1080P];
          if (typeof val === 'string') {
            registerTrackFromPath(TRACK_NATIVE_1080P, path.resolve(baseDir, val));
          } else {
            const subBase =
              val && typeof val === 'object' && typeof val.base_dir === 'string'
                ? path.resolve(baseDir, val.base_dir)
                : val && typeof val === 'object' && typeof val.output_dir === 'string' && val.output_dir.trim()
                  ? path.resolve(baseDir, val.output_dir)
                  : baseDir;
            trackEntries.set(TRACK_NATIVE_1080P, { data: val, baseDir: subBase, receiptPath: abs });
          }
        }
        if (hasScalingKey) {
          const val = tracksObj[TRACK_DEFAULT_SCALING] ?? tracksObj.default_player_scaling;
          if (typeof val === 'string') {
            registerTrackFromPath(TRACK_DEFAULT_SCALING, path.resolve(baseDir, val));
          } else {
            const subBase =
              val && typeof val === 'object' && typeof val.base_dir === 'string'
                ? path.resolve(baseDir, val.base_dir)
                : val && typeof val === 'object' && typeof val.output_dir === 'string' && val.output_dir.trim()
                  ? path.resolve(baseDir, val.output_dir)
                  : baseDir;
            trackEntries.set(TRACK_DEFAULT_SCALING, { data: val, baseDir: subBase, receiptPath: abs });
          }
        }
      } else {
        const trackName =
          normalizeTrackName(options.track || doc.tour_profile || doc.scaling_mode) || TRACK_NATIVE_1080P;
        trackEntries.set(trackName, { data: doc, baseDir, receiptPath: abs });
      }
    }
  }

  return { trackEntries, failures };
}

export function evaluateDeliveryVisuals(options = {}) {
  const manifestPath = options.manifestPath || path.join(REPO_ROOT, DEFAULT_MANIFEST_REL_PATH);
  const strict = Boolean(options.strict);
  const baseOnly = !strict && Boolean(options.baseOnly);
  const verifyFilesMode = strict
    ? 'always'
    : options.verifyFiles === true
      ? 'always'
      : options.verifyFiles === false
        ? 'never'
        : 'auto';

  const manifestRes = loadDeliveryManifest(manifestPath);
  const topFailures = [...manifestRes.failures];
  const topWarnings = [];

  const resolved = resolveReceiptBundle(options);
  topFailures.push(...resolved.failures);

  if (resolved.trackEntries.size === 0 && resolved.failures.length === 0) {
    topFailures.push(
      makeFailure(
        'RECEIPTS_NOT_FOUND',
        'input',
        'No delivery visual receipts provided. Pass --receipts <path> or --native-receipts/--scaling-receipts.'
      )
    );
  }

  // Enforce separated directories when both tracks come from paths
  const nativeEntry = resolved.trackEntries.get(TRACK_NATIVE_1080P);
  const scalingEntry = resolved.trackEntries.get(TRACK_DEFAULT_SCALING);
  if (
    nativeEntry &&
    scalingEntry &&
    nativeEntry.receiptPath &&
    scalingEntry.receiptPath &&
    nativeEntry.receiptPath === scalingEntry.receiptPath &&
    nativeEntry.data === scalingEntry.data
  ) {
    topFailures.push(
      makeFailure(
        'DUAL_TRACK_DIRECTORIES_NOT_SEPARATED',
        'track_separation',
        'Track A (native_1080p) and Track B (default_scaling) must not share the same receipt file'
      )
    );
  }
  if (
    nativeEntry &&
    scalingEntry &&
    nativeEntry.baseDir &&
    scalingEntry.baseDir &&
    nativeEntry.receiptPath !== scalingEntry.receiptPath &&
    path.resolve(nativeEntry.baseDir) === path.resolve(scalingEntry.baseDir)
  ) {
    topFailures.push(
      makeFailure(
        'DUAL_TRACK_DIRECTORIES_NOT_SEPARATED',
        'track_separation',
        'Track A (native_1080p) and Track B (default_scaling) must use separate output directories'
      )
    );
  }

  // In strict mode, BOTH Track A and Track B are mandatory
  if (strict) {
    for (const reqTrack of CANONICAL_TRACKS) {
      if (!resolved.trackEntries.has(reqTrack)) {
        topFailures.push(
          makeFailure(
            'MISSING_REQUIRED_TRACK',
            'track_separation',
            `Strict mode requires both Track A (native_1080p) and Track B (default_scaling); missing '${reqTrack}'`,
            { track: reqTrack }
          )
        );
      }
    }
  }

  const tracksReport = {};
  const allFailures = [...topFailures];
  const allWarnings = [...topWarnings];

  if (manifestRes.ok && manifestRes.manifest) {
    for (const [trackName, entry] of resolved.trackEntries.entries()) {
      const report = validateTrackReceipt(entry.data, {
        expectedTrack: trackName,
        manifest: manifestRes.manifest,
        baseDir: entry.baseDir,
        receiptPath: entry.receiptPath,
        verifyFilesMode,
        strict,
        baseOnly,
      });
      tracksReport[trackName] = report;
      allFailures.push(...report.failures);
      allWarnings.push(...report.warnings);
    }
  }

  const evaluatedTracks = Object.keys(tracksReport);
  const trackReportsList = Object.values(tracksReport);
  const dualTrackVerified =
    Boolean(tracksReport[TRACK_NATIVE_1080P]?.ok) &&
    Boolean(tracksReport[TRACK_DEFAULT_SCALING]?.ok) &&
    topFailures.length === 0;

  const noonClearPass =
    trackReportsList.length > 0 && trackReportsList.every((t) => t.noon_clear_independent_pass === true);
  const overcastPass =
    trackReportsList.length > 0 && trackReportsList.every((t) => t.overcast_independent_pass === true);
  const specialtyPass =
    trackReportsList.length > 0 && trackReportsList.every((t) => t.specialty_coverage?.ok === true);
  const movingCameraPass =
    trackReportsList.length > 0 && trackReportsList.every((t) => t.moving_camera?.ok === true);

  const ok =
    manifestRes.ok &&
    evaluatedTracks.length > 0 &&
    allFailures.length === 0 &&
    trackReportsList.every((t) => t.ok === true) &&
    noonClearPass &&
    overcastPass &&
    (!strict || dualTrackVerified);

  const failureCodes = Array.from(new Set(allFailures.map((f) => f.code))).sort();

  return {
    schema_version: SCHEMA_VERSION,
    ok,
    status: ok ? 'delivery_visual_gate_passed' : 'delivery_visual_gate_failed',
    strict,
    verify_files_mode: verifyFilesMode,
    manifest_path: manifestRes.path,
    manifest_contract_id: manifestRes.manifest?.contract_id ?? null,
    tracks_evaluated: evaluatedTracks,
    tracks: tracksReport,
    summary: {
      dual_track_verified: dualTrackVerified,
      base_shots_expected_per_track: Number(manifestRes.manifest?.expected_total_shots ?? 72),
      all_conditions_independent_pass: noonClearPass && overcastPass,
      noon_clear_independent_pass: noonClearPass,
      overcast_independent_pass: overcastPass,
      specialty_coverage_verified: specialtyPass,
      moving_camera_verified: movingCameraPass,
      total_failures: allFailures.length,
      total_warnings: allWarnings.length,
    },
    failure_codes: failureCodes,
    failures: allFailures,
    warnings: allWarnings,
  };
}

// ============================================================================
// Real Minimal PNG Encoder & Built-In Self-Check Suite (--self-check)
// ============================================================================

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(typeStr, dataBuf) {
  const typeBuf = Buffer.from(typeStr, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, dataBuf])), 0);
  return Buffer.concat([lenBuf, typeBuf, dataBuf, crcBuf]);
}

export function createSyntheticPngBuffer(width = 16, height = 9, tag = 'seed') {
  const w = Math.max(1, Math.trunc(width));
  const h = Math.max(1, Math.trunc(height));
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const hash = crypto.createHash('sha256').update(String(tag)).digest();
  const rowSize = 1 + w * 3;
  const raw = Buffer.alloc(rowSize * h);
  for (let y = 0; y < h; y += 1) {
    const rowOff = y * rowSize;
    raw[rowOff] = 0; // filter None
    for (let x = 0; x < w; x += 1) {
      const px = rowOff + 1 + x * 3;
      raw[px] = (hash[(x + y) % 32] + x * 7) & 0xff;
      raw[px + 1] = (hash[(x + y + 11) % 32] + y * 13) & 0xff;
      raw[px + 2] = (hash[(x + y + 23) % 32] + ((x ^ y) * 5)) & 0xff;
    }
  }
  const idatData = zlib.deflateSync(raw);
  return Buffer.concat([
    PNG_MAGIC,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idatData),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function buildSelfCheckTrack(dir, manifest, trackProfile, viewport, internalResolution) {
  fs.mkdirSync(dir, { recursive: true });
  const isNative = trackProfile === TRACK_NATIVE_1080P;
  const makeShotBase = (id, camPos, camLook, fov, weather, timeH, preset, condId, extra = {}) => {
    const pngName = `${id}.png`;
    const pngPath = path.join(dir, pngName);
    const pngBuf = createSyntheticPngBuffer(16, 9, `${trackProfile}:${id}`);
    fs.writeFileSync(pngPath, pngBuf);
    const sha = sha256Buffer(pngBuf);
    return {
      schema_version: 'seed_native_visual_receipt_v1',
      delivery_contract_version: manifest.contract_id,
      camera_id: id,
      commit: 'ba19280385d64f9e1584fd01d600e5329c53e127',
      build_hash: 'b1c2d3e4f5061728394a5b6c7d8e9f0123456789abcdef0123456789abcdef01',
      asset_manifest_hash: 'f1e2d3c4b5a69788796a5b4c3d2e1f00112233445566778899aabbccddeeff00',
      device: 'NVIDIA GeForce RTX 4060',
      driver: 'vulkan 1.3.280',
      renderer: 'forward_plus',
      graphics_api: 'vulkan',
      display_server: 'Windows',
      proof_backend: 'godot_native_forward_plus',
      native_godot_forward_plus: true,
      is_native_gpu_verified: true,
      is_mock_test: false,
      viewport,
      internal_resolution: internalResolution,
      scaling_mode: trackProfile,
      tour_profile: trackProfile,
      scaling_details: {
        tour_profile: trackProfile,
        bypass_hidpi_scaling: isNative,
        hidpi_cap_active: !isNative,
        scaling_3d_scale: isNative ? 1.0 : Number((internalResolution[1] / viewport[1]).toFixed(4)),
      },
      world_seed: manifest.world_seed,
      camera: { id, pos: camPos, look_at: camLook, fov_deg: fov },
      weather,
      time: timeH,
      resolved_lighting: {
        condition_id: condId || 'specialty',
        lighting_preset: preset,
        sun_elevation_deg: condId === 'noon_clear' ? 54.0 : 32.0,
        sun_energy: condId === 'night' ? 0.0 : 2.3,
        sun_shadow_enabled: true,
        contact_shadows_enabled: true,
        ssao_enabled: true,
        v7_style_override_active: false,
      },
      visual_metrics: {
        brightness: condId === 'overcast' ? 0.46 : 0.56,
        contrast: 0.19,
        contrast_ratio: 3.4,
        blown_out_ratio: 0.004,
        crushed_black_ratio: 0.005,
        contact_shadow_score: 0.78,
        readability_score: 0.88,
        material_separation_score: 0.84,
        completeness_score: 0.99,
        void_pixel_ratio: 0.0,
      },
      material_layout_version: 'seed_material_layout_v07',
      resident_tiles: { total: 24, terrain_loaded_tiles: 16, surface_patch_resident: 8 },
      geometry: { draw_calls: 420, primitives: 380000 },
      active_lights: { directional: condId === 'night' ? 0 : 1, fixture_active: 14, total: 15 },
      cpu_frame_ms: { median: 5.8, p95: 7.4, sample_count: 12 },
      gpu_frame_ms: { median: 10.6, p95: 13.1, sample_count: 12, verified: true },
      vram_mb: 2540.0,
      screenshot_sha256: sha,
      image_sha256: sha,
      image_filename: pngName,
      image_path: pngPath,
      post_draw_verified: true,
      ...extra,
    };
  };

  const captures = [];
  for (const cam of manifest.cameras) {
    for (const cond of manifest.conditions) {
      const id = `${cam.id}__${cond.id}`;
      captures.push(
        makeShotBase(id, cam.pos, cam.look_at, cam.fov_deg, cond.weather_id, cond.time_of_day_hours, cond.lighting_preset, cond.id, {
          tour_camera_id: cam.id,
          base_camera_id: cam.id,
          condition_id: cond.id,
          region: cam.region,
          independent_pass_required: Boolean(cond.independentPassRequired),
        })
      );
    }
  }

  const specialtyShots = [
    ...REQUIRED_LANDFORM_FAMILIES.map((lf, idx) =>
      makeShotBase(`spec_landform_${lf}`, [100 + idx * 50, 45, -300], [120 + idx * 50, 35, -360], 64, 'clear', 12.0, 'day_clear', '', {
        shot_kind: 'specialty',
        landform_family: lf,
      })
    ),
    ...REQUIRED_CAPITALS.map((cap, idx) =>
      makeShotBase(`spec_capital_${cap}`, [200 + idx * 80, 55, -500], [220 + idx * 80, 40, -560], 64, 'clear', 12.0, 'day_clear', '', {
        shot_kind: 'specialty',
        capital_id: cap,
      })
    ),
    ...REQUIRED_SPECIALTY_DOMAINS.map((dom, idx) =>
      makeShotBase(`spec_domain_${dom}`, [300 + idx * 40, 28, -700], [315 + idx * 40, 24, -740], 62, dom === 'snow' ? 'overcast' : 'clear', 13.0, 'day_clear', '', {
        shot_kind: 'specialty',
        specialty_domain: dom,
      })
    ),
  ];

  const receipt = {
    schema_version: 'seed_native_visual_receipt_v1',
    delivery_contract_version: manifest.contract_id,
    ok: true,
    status: 'completed',
    tour_id: 'delivery',
    tour_profile: trackProfile,
    scaling_mode: trackProfile,
    device: 'NVIDIA GeForce RTX 4060',
    driver: 'vulkan 1.3.280',
    renderer: 'forward_plus',
    graphics_api: 'vulkan',
    display_server: 'Windows',
    proof_backend: 'godot_native_forward_plus',
    native_godot_forward_plus: true,
    is_native_gpu_verified: true,
    is_mock_test: false,
    world_seed: manifest.world_seed,
    captures_expected: captures.length,
    captures_completed: captures.length,
    captures,
    specialty_shots: specialtyShots,
    moving_camera_sequences: [
      {
        sequence_id: `walkthrough_greyharbor_${trackProfile}`,
        scaling_mode: trackProfile,
        frames_captured: 120,
        flicker_count: 0,
        flicker_rate: 0.0,
        lod_pop_count: 1,
        temporal_ghosting_score: 0.05,
        horizon_seam_p95_px: 0.74,
        horizon_seam_continuity: 0.996,
      },
    ],
  };

  const receiptPath = path.join(dir, 'tour_receipt.json');
  fs.writeFileSync(receiptPath, JSON.stringify(receipt, null, 2));
  return { receipt, receiptPath };
}

export function runSelfCheck() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-m4-03-delivery-visuals-'));
  try {
    const manifestRes = loadDeliveryManifest();
    if (!manifestRes.ok) {
      return { ok: false, error: 'manifest_load_failed', failures: manifestRes.failures };
    }
    const nativeDir = path.join(tmpDir, 'native_1080p');
    const scalingDir = path.join(tmpDir, 'default_scaling');
    const nativeBuild = buildSelfCheckTrack(nativeDir, manifestRes.manifest, TRACK_NATIVE_1080P, [1920, 1080], [1920, 1080]);
    buildSelfCheckTrack(scalingDir, manifestRes.manifest, 'default_player_scaling', [2560, 1440], [1920, 1080]);

    const passRes = evaluateDeliveryVisuals({
      receiptsPath: tmpDir,
      strict: true,
      verifyFiles: true,
    });

    const dummyRes = evaluateDeliveryVisuals({
      bundleObject: {
        ...nativeBuild.receipt,
        device: 'Dummy/Headless',
        driver: 'dummy',
        graphics_api: 'dummy',
        proof_backend: 'dummy_headless',
      },
      baseDir: nativeDir,
    });

    const noonFailReceipt = structuredClone(nativeBuild.receipt);
    const noonShot = noonFailReceipt.captures.find((c) => c.camera_id === 'noon_market_plaza__noon_clear');
    noonShot.resolved_lighting.lighting_preset = 'sundown_golden';
    const noonFailRes = evaluateDeliveryVisuals({
      bundleObject: noonFailReceipt,
      baseDir: nativeDir,
    });

    const mixedReceipt = structuredClone(nativeBuild.receipt);
    mixedReceipt.captures[0].scaling_mode = 'default_scaling';
    mixedReceipt.captures[0].tour_profile = 'default_scaling';
    const mixedRes = evaluateDeliveryVisuals({
      bundleObject: mixedReceipt,
      baseDir: nativeDir,
    });

    const checks = {
      dual_track_strict_pass: passRes.ok === true && passRes.summary.dual_track_verified === true,
      rejected_dummy_gpu: dummyRes.ok === false && dummyRes.failure_codes.includes('FAKE_OR_NON_GPU_RECEIPT'),
      rejected_noon_dusk_masking:
        noonFailRes.ok === false &&
        noonFailRes.summary.noon_clear_independent_pass === false &&
        noonFailRes.failure_codes.includes('NOON_DUSK_MASKING_FORBIDDEN'),
      rejected_mixed_scaling_track: mixedRes.ok === false && mixedRes.failure_codes.includes('MIXED_SCALING_TRACK'),
    };
    const ok = Object.values(checks).every(Boolean);
    return { schema_version: SCHEMA_VERSION, ok, checks };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function parseCliArgs(argv) {
  const opts = {
    manifestPath: '',
    receiptsPath: '',
    nativeReceiptsPath: '',
    scalingReceiptsPath: '',
    track: '',
    strict: false,
    verifyFiles: undefined,
    baseOnly: false,
    json: false,
    selfCheck: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--manifest' && argv[i + 1]) {
      opts.manifestPath = argv[++i];
    } else if (tok.startsWith('--manifest=')) {
      opts.manifestPath = tok.slice('--manifest='.length);
    } else if ((tok === '--receipts' || tok === '--receipt' || tok === '--dir') && argv[i + 1]) {
      opts.receiptsPath = argv[++i];
    } else if (tok.startsWith('--receipts=')) {
      opts.receiptsPath = tok.slice('--receipts='.length);
    } else if (tok.startsWith('--receipt=')) {
      opts.receiptsPath = tok.slice('--receipt='.length);
    } else if (tok.startsWith('--dir=')) {
      opts.receiptsPath = tok.slice('--dir='.length);
    } else if ((tok === '--native-receipts' || tok === '--native-dir') && argv[i + 1]) {
      opts.nativeReceiptsPath = argv[++i];
    } else if (tok.startsWith('--native-receipts=')) {
      opts.nativeReceiptsPath = tok.slice('--native-receipts='.length);
    } else if (tok.startsWith('--native-dir=')) {
      opts.nativeReceiptsPath = tok.slice('--native-dir='.length);
    } else if ((tok === '--scaling-receipts' || tok === '--player-scaling-dir') && argv[i + 1]) {
      opts.scalingReceiptsPath = argv[++i];
    } else if (tok.startsWith('--scaling-receipts=')) {
      opts.scalingReceiptsPath = tok.slice('--scaling-receipts='.length);
    } else if (tok.startsWith('--player-scaling-dir=')) {
      opts.scalingReceiptsPath = tok.slice('--player-scaling-dir='.length);
    } else if ((tok === '--track' || tok === '--profile') && argv[i + 1]) {
      opts.track = argv[++i];
    } else if (tok.startsWith('--track=')) {
      opts.track = tok.slice('--track='.length);
    } else if (tok.startsWith('--profile=')) {
      opts.track = tok.slice('--profile='.length);
    } else if (tok === '--strict') {
      opts.strict = true;
    } else if (tok === '--verify-files') {
      opts.verifyFiles = true;
    } else if (tok === '--no-verify-files') {
      opts.verifyFiles = false;
    } else if (tok === '--base-only') {
      opts.baseOnly = true;
    } else if (tok === '--json') {
      opts.json = true;
    } else if (tok === '--self-check') {
      opts.selfCheck = true;
    }
  }
  return opts;
}

function printHumanReport(report) {
  console.log(
    `[m4-03-delivery-visuals] status=${report.status} ok=${report.ok} strict=${report.strict} tracks=${report.tracks_evaluated.join(',') || 'none'}`
  );
  console.log(
    `  dual_track_verified=${report.summary.dual_track_verified} noon_clear=${report.summary.noon_clear_independent_pass} overcast=${report.summary.overcast_independent_pass} specialty=${report.summary.specialty_coverage_verified} moving_camera=${report.summary.moving_camera_verified} failures=${report.summary.total_failures}`
  );
  for (const [trackName, tr] of Object.entries(report.tracks || {})) {
    console.log(
      `  track[${trackName}]: ok=${tr.ok} base=${tr.base_shots_verified}/${tr.base_shots_expected} noon=${tr.noon_clear_independent_pass} overcast=${tr.overcast_independent_pass} specialty=${tr.specialty_coverage?.ok} moving_cam=${tr.moving_camera?.ok} files_verified=${tr.files_verified_count}`
    );
  }
  if (report.failures.length > 0) {
    console.error(`  FAILURE CODES: ${report.failure_codes.join(', ')}`);
    for (const f of report.failures.slice(0, 25)) {
      const scope = [f.track, f.shot_id].filter(Boolean).join('/');
      console.error(`    - [${f.code}]${scope ? ` (${scope})` : ''}: ${f.detail}`);
    }
  }
}

function main() {
  const cli = parseCliArgs(process.argv.slice(2));
  if (cli.selfCheck) {
    const res = runSelfCheck();
    if (cli.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`check-delivery-visuals --self-check: ok=${res.ok} checks=${JSON.stringify(res.checks)}`);
    }
    process.exit(res.ok ? 0 : 1);
  }

  const report = evaluateDeliveryVisuals({
    manifestPath: cli.manifestPath || undefined,
    receiptsPath: cli.receiptsPath || undefined,
    nativeReceiptsPath: cli.nativeReceiptsPath || undefined,
    scalingReceiptsPath: cli.scalingReceiptsPath || undefined,
    track: cli.track || undefined,
    strict: cli.strict,
    verifyFiles: cli.verifyFiles,
    baseOnly: cli.baseOnly,
  });

  if (cli.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    printHumanReport(report);
  }
  process.exit(report.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
