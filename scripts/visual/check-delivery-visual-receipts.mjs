#!/usr/bin/env node
/**
 * M1-01 Native GPU Delivery Visual Receipts Gate (72-Shot All-Conditions Contract).
 *
 * Deterministically validates native Forward+ GPU visual capture receipts against
 * `godot/data/visual_tour_delivery.json` (12 frozen base cameras x 6 mandatory
 * lighting/weather conditions = 72 standard shots per capture profile).
 *
 * FAIL-CLOSED GUARANTEES:
 * - Rejects Dummy, Headless, Mock, CPU Replay, WebGL, and software rasterizers
 *   from passing or claiming `is_native_gpu_verified: true`.
 * - Verifies all 72 `(base_camera_id, condition_id)` pairs are present with zero
 *   missing or duplicate shots.
 * - Verifies `noon_clear` and `overcast` independent pass conditions (forbids
 *   compensating weak midday/overcast with dusk/sunset lighting or weather).
 * - Enforces strict separation between `native_1080p` and `default_player_scaling`
 *   (mixing profiles in a single tour receipt or directory is hard-rejected).
 * - Verifies all 24 mandatory per-shot receipt fields, non-zero PNG SHA-256 hashes,
 *   exact disk PNG magic header + SHA-256 match (when PNGs exist or required), and
 *   frozen camera coordinate integrity.
 *
 * Usage:
 *   node scripts/visual/check-delivery-visual-receipts.mjs --dir <dir> [--profile native_1080p|default_player_scaling] [--json]
 *   node scripts/visual/check-delivery-visual-receipts.mjs --receipt <tour_receipt.json> [--json]
 *   node scripts/visual/check-delivery-visual-receipts.mjs --native-dir <dir> --player-scaling-dir <dir> [--json]
 *   node scripts/visual/check-delivery-visual-receipts.mjs --self-check
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

export const VALIDATOR_SCHEMA_VERSION = 'seed_delivery_visual_receipts_gate_v1';
export const DELIVERY_CONFIG_REL_PATH = 'godot/data/visual_tour_delivery.json';
export const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
export const ZERO_SHA256 = '0000000000000000000000000000000000000000000000000000000000000000';
export const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export const REQUIRED_SHOT_FIELDS = Object.freeze([
  'commit',
  'build_hash',
  'asset_manifest_hash',
  'device',
  'driver',
  'renderer',
  'graphics_api',
  'viewport',
  'internal_resolution',
  'scaling_mode',
  'world_seed',
  'camera',
  'weather',
  'time',
  'resolved_lighting',
  'material_layout_version',
  'resident_tiles',
  'geometry',
  'active_lights',
  'cpu_frame_ms',
  'gpu_frame_ms',
  'vram_mb',
  'screenshot_sha256',
  'is_native_gpu_verified',
]);

export const VALID_GRAPHICS_APIS = new Set(['vulkan', 'd3d12', 'metal']);
export const VALID_PROFILES = new Set(['native_1080p', 'default_player_scaling']);

const INVALID_GPU_PATTERN = /(dummy|headless|mock|cpu[\s_-]*replay|offline|swiftshader|llvmpipe|lavapipe|softpipe|software|microsoft basic render|warp|webgl|threejs|chromium|playwright|none|unknown|unverified)/i;
const INVALID_BACKEND_PATTERN = /(dummy|headless|mock|cpu[\s_-]*replay|offline|webgl|threejs|software|fallback|preview|reconstructor)/i;
const INVALID_DRIVER_PATTERN = /(dummy|headless|mock|cpu[\s_-]*replay|software|webgl|none|unknown)/i;
const DUSK_PRESET_PATTERN = /(dusk|sundown|sunset|golden|night|dawn)/i;
const SHA256_HEX_RE = /^[a-f0-9]{64}$/i;

function readJsonSafe(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return { ok: true, data: JSON.parse(raw) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export function loadDeliveryConfig(repoRoot = REPO_ROOT) {
  const cfgPath = path.join(repoRoot, DELIVERY_CONFIG_REL_PATH);
  const res = readJsonSafe(cfgPath);
  if (!res.ok) {
    throw new Error(`Failed to load ${DELIVERY_CONFIG_REL_PATH}: ${res.error}`);
  }
  return res.data;
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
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

function extractTimeHours(shot) {
  if (typeof shot.time === 'number' && Number.isFinite(shot.time)) {
    return shot.time;
  }
  if (shot.time && typeof shot.time === 'object' && Number.isFinite(Number(shot.time.hours))) {
    return Number(shot.time.hours);
  }
  if (Number.isFinite(Number(shot.time_hours))) {
    return Number(shot.time_hours);
  }
  return NaN;
}

export function validateNativeGpuIdentity(meta) {
  const reasons = [];
  if (!meta || typeof meta !== 'object') {
    return { valid: false, reasons: ['missing_metadata_object'] };
  }

  const device = String(meta.device ?? meta.gpu_device ?? '').trim();
  const driver = String(meta.driver ?? meta.rendering_driver ?? '').trim();
  const renderer = String(meta.renderer ?? meta.rendering_method ?? '').trim().toLowerCase();
  const graphicsApi = String(meta.graphics_api ?? '').trim().toLowerCase();
  const displayServer = String(meta.display_server ?? '').trim();
  const proofBackend = String(meta.proof_backend ?? meta.backend ?? '').trim();

  if (meta.is_mock_test === true || meta.mock_simulated_forward_plus === true) {
    reasons.push('mock_renderer_forbidden');
  }
  if (meta.is_cpu_replay === true || meta.cpu_replay === true) {
    reasons.push('cpu_replay_forbidden');
  }
  if (meta.is_native_gpu_verified !== true) {
    reasons.push('is_native_gpu_verified_not_true');
  }
  if (meta.native_godot_forward_plus !== true) {
    reasons.push('native_godot_forward_plus_not_true');
  }
  if (proofBackend !== 'godot_native_forward_plus' || INVALID_BACKEND_PATTERN.test(proofBackend)) {
    reasons.push(`invalid_proof_backend:${proofBackend || 'missing'}`);
  }
  if (renderer !== 'forward_plus') {
    reasons.push(`renderer_not_forward_plus:${renderer || 'missing'}`);
  }
  if (!VALID_GRAPHICS_APIS.has(graphicsApi)) {
    reasons.push(`invalid_graphics_api:${graphicsApi || 'missing'}`);
  }
  if (!device || INVALID_GPU_PATTERN.test(device)) {
    reasons.push(`invalid_gpu_device:${device || 'missing'}`);
  }
  if (!driver || INVALID_DRIVER_PATTERN.test(driver)) {
    reasons.push(`invalid_driver:${driver || 'missing'}`);
  }
  if (displayServer && /headless|dummy|none|unknown/i.test(displayServer)) {
    reasons.push(`invalid_display_server:${displayServer}`);
  }

  return { valid: reasons.length === 0, reasons };
}

function validateShotRecord(shot, context) {
  const {
    parentReceipt,
    baseDir,
    cameraMap,
    conditionMap,
    expectedProfile,
    requireFiles,
  } = context;

  const failures = [];
  const spoofedClaims = [];
  const shotId = String(shot.camera_id || shot.id || 'unknown_shot');

  // 1. Verify all 24 mandatory fields exist (non-undefined / non-null where required)
  const missingFields = [];
  for (const field of REQUIRED_SHOT_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(shot, field) || shot[field] === undefined || shot[field] === null) {
      missingFields.push(field);
    }
  }
  if (missingFields.length > 0) {
    failures.push({
      id: `shot_missing_required_fields:${shotId}`,
      category: 'schema',
      shot_id: shotId,
      detail: `Shot ${shotId} missing required fields: ${missingFields.join(', ')}`,
    });
  }

  // 2. Hard-reject Dummy / Headless / Mock / CPU Replay / non-Forward+ GPU identity
  const mergedGpu = {
    ...parentReceipt,
    ...shot,
    device: shot.device ?? shot.gpu_device ?? parentReceipt.device ?? parentReceipt.gpu_device,
    driver: shot.driver ?? shot.rendering_driver ?? parentReceipt.driver ?? parentReceipt.rendering_driver,
    renderer: shot.renderer ?? shot.rendering_method ?? parentReceipt.renderer ?? parentReceipt.rendering_method,
    graphics_api: shot.graphics_api ?? parentReceipt.graphics_api,
    display_server: shot.display_server ?? parentReceipt.display_server,
    proof_backend: shot.proof_backend ?? parentReceipt.proof_backend,
    native_godot_forward_plus: shot.native_godot_forward_plus ?? parentReceipt.native_godot_forward_plus,
    is_native_gpu_verified: shot.is_native_gpu_verified,
    is_mock_test: shot.is_mock_test === true || parentReceipt.is_mock_test === true,
    mock_simulated_forward_plus:
      shot.mock_simulated_forward_plus === true || parentReceipt.mock_simulated_forward_plus === true,
    is_cpu_replay: shot.is_cpu_replay === true || parentReceipt.is_cpu_replay === true,
  };
  const gpuCheck = validateNativeGpuIdentity(mergedGpu);
  if (!gpuCheck.valid) {
    spoofedClaims.push({
      id: `unverified_or_spoofed_gpu:${shotId}`,
      shot_id: shotId,
      reasons: gpuCheck.reasons,
    });
    failures.push({
      id: `unverified_or_spoofed_gpu:${shotId}`,
      category: 'native_gpu_honesty',
      shot_id: shotId,
      detail: `Shot ${shotId} rejected by native GPU guard: ${gpuCheck.reasons.join(', ')}`,
    });
  }

  // 3. Post-draw verification
  if (shot.post_draw_verified !== true) {
    failures.push({
      id: `shot_missing_post_draw:${shotId}`,
      category: 'capture_integrity',
      shot_id: shotId,
      detail: `Shot ${shotId} does not have post_draw_verified === true`,
    });
  }

  // 4. Viewport, internal_resolution, and strict profile separation
  const shotProfile = String(shot.tour_profile ?? shot.scaling_mode ?? '').trim();
  if (!VALID_PROFILES.has(shotProfile)) {
    failures.push({
      id: `shot_invalid_scaling_mode:${shotId}`,
      category: 'profile_separation',
      shot_id: shotId,
      detail: `Shot ${shotId} has invalid scaling_mode '${shotProfile}' (expected native_1080p or default_player_scaling)`,
    });
  } else if (expectedProfile && shotProfile !== expectedProfile) {
    failures.push({
      id: `mixed_scaling_profiles_forbidden:${shotId}`,
      category: 'profile_separation',
      shot_id: shotId,
      detail: `Shot ${shotId} scaling_mode '${shotProfile}' mixes with tour profile '${expectedProfile}'`,
    });
  }

  if (!isValidResolutionPair(shot.viewport)) {
    failures.push({
      id: `shot_invalid_viewport:${shotId}`,
      category: 'resolution',
      shot_id: shotId,
      detail: `Shot ${shotId} viewport must be [w, h] > 0`,
    });
  }
  if (!isValidResolutionPair(shot.internal_resolution)) {
    failures.push({
      id: `shot_invalid_internal_resolution:${shotId}`,
      category: 'resolution',
      shot_id: shotId,
      detail: `Shot ${shotId} internal_resolution must be [w, h] > 0`,
    });
  }
  if (
    shotProfile === 'native_1080p' &&
    isValidResolutionPair(shot.viewport) &&
    isValidResolutionPair(shot.internal_resolution)
  ) {
    const [vw, vh] = shot.viewport.map(Number);
    const [iw, ih] = shot.internal_resolution.map(Number);
    if (vw !== 1920 || vh !== 1080 || iw !== 1920 || ih !== 1080) {
      failures.push({
        id: `native_1080p_resolution_mismatch:${shotId}`,
        category: 'profile_separation',
        shot_id: shotId,
        detail: `native_1080p shot ${shotId} requires viewport=[1920,1080] and internal_resolution=[1920,1080], got viewport=[${vw},${vh}] internal=[${iw},${ih}]`,
      });
    }
  }

  // 5. Commit, build_hash, asset_manifest_hash, material_layout_version, world_seed
  if (typeof shot.commit !== 'string' || shot.commit.trim().length < 7) {
    failures.push({
      id: `shot_invalid_commit:${shotId}`,
      category: 'provenance',
      shot_id: shotId,
      detail: `Shot ${shotId} commit must be a non-empty git commit hash`,
    });
  }
  if (typeof shot.build_hash !== 'string' || shot.build_hash.trim().length < 8) {
    failures.push({
      id: `shot_invalid_build_hash:${shotId}`,
      category: 'provenance',
      shot_id: shotId,
      detail: `Shot ${shotId} build_hash must be non-empty`,
    });
  }
  if (typeof shot.asset_manifest_hash !== 'string' || shot.asset_manifest_hash.trim().length < 8) {
    failures.push({
      id: `shot_invalid_asset_manifest_hash:${shotId}`,
      category: 'provenance',
      shot_id: shotId,
      detail: `Shot ${shotId} asset_manifest_hash must be non-empty`,
    });
  }
  if (typeof shot.material_layout_version !== 'string' || shot.material_layout_version.trim().length === 0) {
    failures.push({
      id: `shot_invalid_material_layout_version:${shotId}`,
      category: 'provenance',
      shot_id: shotId,
      detail: `Shot ${shotId} material_layout_version must be non-empty`,
    });
  }
  if (!Number.isInteger(Number(shot.world_seed)) || Number(shot.world_seed) <= 0) {
    failures.push({
      id: `shot_invalid_world_seed:${shotId}`,
      category: 'provenance',
      shot_id: shotId,
      detail: `Shot ${shotId} world_seed must be a positive integer`,
    });
  }

  // 6. Camera & Condition identification + pose & all-conditions integrity
  const baseCameraId = String(
    shot.base_camera_id ??
      (shot.camera && typeof shot.camera === 'object' ? shot.camera.base_camera_id ?? shot.camera.id : '') ??
      shot.tour_camera_id ??
      ''
  ).trim();
  const conditionId = String(shot.condition_id ?? '').trim();

  const camSpec = cameraMap.get(baseCameraId);
  if (!camSpec) {
    failures.push({
      id: `shot_unknown_base_camera:${shotId}`,
      category: 'camera_contract',
      shot_id: shotId,
      detail: `Shot ${shotId} references unknown base_camera_id '${baseCameraId}'`,
    });
  } else {
    const livePos =
      (shot.camera && typeof shot.camera === 'object' ? shot.camera.pos : null) ?? shot.cam_pos;
    const liveFov = Number(
      (shot.camera && typeof shot.camera === 'object' ? shot.camera.fov_deg : undefined) ??
        shot.fov_deg
    );
    if (!vec3Close(livePos, camSpec.pos, 0.05)) {
      failures.push({
        id: `shot_camera_pose_drift:${shotId}`,
        category: 'camera_contract',
        shot_id: shotId,
        detail: `Shot ${shotId} camera pos drifted from frozen ${baseCameraId} coordinates`,
      });
    }
    if (!Number.isFinite(liveFov) || Math.abs(liveFov - Number(camSpec.fov_deg)) > 0.1) {
      failures.push({
        id: `shot_camera_fov_drift:${shotId}`,
        category: 'camera_contract',
        shot_id: shotId,
        detail: `Shot ${shotId} FOV ${liveFov} drifted from frozen ${baseCameraId} FOV ${camSpec.fov_deg}`,
      });
    }
  }

  const condSpec = conditionMap.get(conditionId);
  const timeH = extractTimeHours(shot);
  const weather = String(shot.weather ?? shot.weather_id ?? '').trim().toLowerCase();
  const resolvedLighting =
    shot.resolved_lighting && typeof shot.resolved_lighting === 'object'
      ? shot.resolved_lighting
      : {};
  const lightingPreset = String(
    resolvedLighting.lighting_preset ?? resolvedLighting.preset_id ?? shot.lighting_preset ?? ''
  ).trim();

  if (!condSpec) {
    failures.push({
      id: `shot_unknown_condition:${shotId}`,
      category: 'condition_contract',
      shot_id: shotId,
      detail: `Shot ${shotId} references unknown condition_id '${conditionId}'`,
    });
  } else {
    if (!Number.isFinite(timeH) || Math.abs(timeH - Number(condSpec.time_of_day_hours)) > 0.5) {
      failures.push({
        id: `shot_time_mismatch:${shotId}`,
        category: 'condition_contract',
        shot_id: shotId,
        detail: `Shot ${shotId} time ${timeH} does not match condition ${conditionId} (${condSpec.time_of_day_hours}h)`,
      });
    }
    if (weather !== String(condSpec.weather_id).toLowerCase()) {
      failures.push({
        id: `shot_weather_mismatch:${shotId}`,
        category: 'condition_contract',
        shot_id: shotId,
        detail: `Shot ${shotId} weather '${weather}' does not match condition ${conditionId} ('${condSpec.weather_id}')`,
      });
    }
    // Independent pass enforcement: NO dusk/sunset compensation for noon_clear or overcast!
    if (conditionId === 'noon_clear') {
      if (!Number.isFinite(timeH) || timeH < 10.5 || timeH > 14.5) {
        failures.push({
          id: `noon_clear_time_out_of_midday_band:${shotId}`,
          category: 'independent_condition_pass',
          shot_id: shotId,
          detail: `noon_clear shot ${shotId} time ${timeH}h outside midday band [10.5, 14.5]`,
        });
      }
      if (DUSK_PRESET_PATTERN.test(lightingPreset)) {
        failures.push({
          id: `noon_clear_dusk_compensation_forbidden:${shotId}`,
          category: 'independent_condition_pass',
          shot_id: shotId,
          detail: `noon_clear shot ${shotId} used dusk/golden lighting preset '${lightingPreset}'`,
        });
      }
    }
    if (conditionId === 'overcast') {
      if (weather !== 'overcast') {
        failures.push({
          id: `overcast_weather_required:${shotId}`,
          category: 'independent_condition_pass',
          shot_id: shotId,
          detail: `overcast shot ${shotId} must have weather === 'overcast', got '${weather}'`,
        });
      }
      if (DUSK_PRESET_PATTERN.test(lightingPreset)) {
        failures.push({
          id: `overcast_dusk_compensation_forbidden:${shotId}`,
          category: 'independent_condition_pass',
          shot_id: shotId,
          detail: `overcast shot ${shotId} used dusk/golden lighting preset '${lightingPreset}'`,
        });
      }
    }
  }

  // 7. Telemetry sanity (non-negative numeric / structured objects)
  if (!Number.isFinite(Number(shot.vram_mb)) || Number(shot.vram_mb) < 0) {
    failures.push({
      id: `shot_invalid_vram:${shotId}`,
      category: 'telemetry',
      shot_id: shotId,
      detail: `Shot ${shotId} vram_mb must be a non-negative finite number`,
    });
  }
  const cpuMs =
    typeof shot.cpu_frame_ms === 'number'
      ? shot.cpu_frame_ms
      : Number(shot.cpu_frame_ms?.median ?? shot.cpu_frame_ms?.mean ?? NaN);
  if (!Number.isFinite(cpuMs) || cpuMs < 0) {
    failures.push({
      id: `shot_invalid_cpu_frame_ms:${shotId}`,
      category: 'telemetry',
      shot_id: shotId,
      detail: `Shot ${shotId} cpu_frame_ms must be numeric or { median/mean >= 0 }`,
    });
  }
  const gpuMs =
    typeof shot.gpu_frame_ms === 'number'
      ? shot.gpu_frame_ms
      : Number(shot.gpu_frame_ms?.median ?? shot.gpu_frame_ms?.mean ?? NaN);
  if (!Number.isFinite(gpuMs) || gpuMs < 0) {
    failures.push({
      id: `shot_invalid_gpu_frame_ms:${shotId}`,
      category: 'telemetry',
      shot_id: shotId,
      detail: `Shot ${shotId} gpu_frame_ms must be numeric or { median/mean >= 0 }`,
    });
  }

  // 8. Screenshot SHA-256 and PNG verification on disk
  const sha = String(shot.screenshot_sha256 ?? '').trim().toLowerCase();
  if (!SHA256_HEX_RE.test(sha) || sha === EMPTY_SHA256 || sha === ZERO_SHA256) {
    failures.push({
      id: `shot_invalid_screenshot_sha256:${shotId}`,
      category: 'capture_integrity',
      shot_id: shotId,
      detail: `Shot ${shotId} screenshot_sha256 is empty, zero, or invalid hex ('${sha}')`,
    });
  } else {
    const candidates = [];
    if (typeof shot.image_path === 'string' && shot.image_path.trim()) {
      candidates.push(shot.image_path.trim());
    }
    if (typeof shot.image_filename === 'string' && shot.image_filename.trim() && baseDir) {
      candidates.push(path.join(baseDir, shot.image_filename.trim()));
    }
    const existingPng = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
    if (existingPng) {
      const buf = fs.readFileSync(existingPng);
      if (buf.length <= 64) {
        failures.push({
          id: `shot_png_too_small:${shotId}`,
          category: 'capture_integrity',
          shot_id: shotId,
          detail: `Shot ${shotId} PNG file is too small (${buf.length} bytes)`,
        });
      } else if (!buf.subarray(0, 8).equals(PNG_MAGIC)) {
        failures.push({
          id: `shot_png_invalid_header:${shotId}`,
          category: 'capture_integrity',
          shot_id: shotId,
          detail: `Shot ${shotId} file does not start with valid PNG magic header`,
        });
      } else {
        const diskSha = sha256Buffer(buf).toLowerCase();
        if (diskSha !== sha) {
          failures.push({
            id: `shot_png_sha256_mismatch:${shotId}`,
            category: 'capture_integrity',
            shot_id: shotId,
            detail: `Shot ${shotId} PNG SHA-256 mismatch (receipt=${sha}, disk=${diskSha})`,
          });
        }
      }
    } else if (requireFiles || candidates.length > 0) {
      failures.push({
        id: `shot_png_missing_on_disk:${shotId}`,
        category: 'capture_integrity',
        shot_id: shotId,
        detail: `Shot ${shotId} referenced PNG missing on disk (${candidates.join(' | ') || 'no path'})`,
      });
    }
  }

  return {
    shotId,
    baseCameraId,
    conditionId,
    shotProfile,
    sha,
    ok: failures.length === 0,
    failures,
    spoofedClaims,
  };
}

export function validateDeliveryTourReceipt(options = {}) {
  const repoRoot = options.repoRoot || REPO_ROOT;
  const config = options.config || loadDeliveryConfig(repoRoot);
  const requireFiles = options.requireFiles !== false;

  let receiptPath = options.receiptPath ? path.resolve(options.receiptPath) : '';
  let receiptObj = options.receiptObject || null;
  let baseDir = options.dir ? path.resolve(options.dir) : '';

  if (!receiptObj) {
    if (!receiptPath && baseDir) {
      receiptPath = path.join(baseDir, 'tour_receipt.json');
    }
    if (!receiptPath || !fs.existsSync(receiptPath)) {
      return {
        schema_version: VALIDATOR_SCHEMA_VERSION,
        ok: false,
        profile: options.expectedProfile || null,
        total_expected: Number(config.expected_total_shots || 72),
        total_verified: 0,
        noon_clear_independent_pass: false,
        overcast_independent_pass: false,
        all_72_shots_verified: false,
        missing_shots: [],
        spoofed_claims: [],
        failures: [
          {
            id: 'tour_receipt_missing',
            category: 'input',
            detail: `Delivery tour_receipt.json not found at '${receiptPath || baseDir || '(none)'}'`,
          },
        ],
        warnings: [],
      };
    }
    if (!baseDir) {
      baseDir = path.dirname(receiptPath);
    }
    const parsed = readJsonSafe(receiptPath);
    if (!parsed.ok) {
      return {
        schema_version: VALIDATOR_SCHEMA_VERSION,
        ok: false,
        profile: options.expectedProfile || null,
        total_expected: Number(config.expected_total_shots || 72),
        total_verified: 0,
        noon_clear_independent_pass: false,
        overcast_independent_pass: false,
        all_72_shots_verified: false,
        missing_shots: [],
        spoofed_claims: [],
        failures: [
          {
            id: 'tour_receipt_invalid_json',
            category: 'input',
            detail: `Failed to parse ${receiptPath}: ${parsed.error}`,
          },
        ],
        warnings: [],
      };
    }
    receiptObj = parsed.data;
  }

  const cameraMap = new Map((config.cameras || []).map((c) => [c.id, c]));
  const conditionMap = new Map((config.conditions || []).map((c) => [c.id, c]));
  const expectedTotal = cameraMap.size * conditionMap.size;

  const failures = [];
  const warnings = [];
  const spoofedClaims = [];

  // 1. Validate top-level receipt status and GPU honesty
  const topProfile = String(
    options.expectedProfile || receiptObj.tour_profile || receiptObj.scaling_mode || ''
  ).trim();
  if (!VALID_PROFILES.has(topProfile)) {
    failures.push({
      id: 'invalid_top_level_profile',
      category: 'profile_separation',
      detail: `Tour receipt tour_profile/scaling_mode must be native_1080p or default_player_scaling, got '${topProfile}'`,
    });
  }
  if (
    options.expectedProfile &&
    receiptObj.tour_profile &&
    String(receiptObj.tour_profile).trim() !== options.expectedProfile
  ) {
    failures.push({
      id: 'tour_profile_mismatch',
      category: 'profile_separation',
      detail: `Expected profile '${options.expectedProfile}', receipt declared '${receiptObj.tour_profile}'`,
    });
  }

  const topGpuCheck = validateNativeGpuIdentity(receiptObj);
  if (!topGpuCheck.valid) {
    spoofedClaims.push({
      id: 'top_level_unverified_or_spoofed_gpu',
      reasons: topGpuCheck.reasons,
    });
    failures.push({
      id: 'top_level_unverified_or_spoofed_gpu',
      category: 'native_gpu_honesty',
      detail: `Tour receipt rejected by native GPU guard: ${topGpuCheck.reasons.join(', ')}`,
    });
  }

  if (receiptObj.ok !== true || String(receiptObj.status || '') !== 'completed') {
    failures.push({
      id: 'tour_receipt_not_completed',
      category: 'tour_status',
      detail: `Tour receipt must have ok===true and status==='completed' (got ok=${receiptObj.ok}, status='${receiptObj.status}')`,
    });
  }

  // 2. Validate every captured shot
  const captures = Array.isArray(receiptObj.captures) ? receiptObj.captures : [];
  const seenPairs = new Map();
  const verifiedPairs = new Set();
  const uniqueShas = new Set();
  const seenProfiles = new Set();

  for (const shot of captures) {
    const res = validateShotRecord(shot, {
      parentReceipt: receiptObj,
      baseDir,
      cameraMap,
      conditionMap,
      expectedProfile: VALID_PROFILES.has(topProfile) ? topProfile : '',
      requireFiles,
    });

    if (res.shotProfile) {
      seenProfiles.add(res.shotProfile);
    }
    if (res.sha && SHA256_HEX_RE.test(res.sha)) {
      uniqueShas.add(res.sha);
    }
    failures.push(...res.failures);
    spoofedClaims.push(...res.spoofedClaims);

    if (res.baseCameraId && res.conditionId) {
      const pairKey = `${res.baseCameraId}__${res.conditionId}`;
      if (seenPairs.has(pairKey)) {
        failures.push({
          id: `duplicate_shot_pair:${pairKey}`,
          category: 'coverage',
          detail: `Duplicate shot detected for ${pairKey}`,
        });
      } else {
        seenPairs.set(pairKey, res);
      }
      if (res.ok) {
        verifiedPairs.add(pairKey);
      }
    }
  }

  if (seenProfiles.size > 1) {
    failures.push({
      id: 'mixed_scaling_profiles_in_receipt',
      category: 'profile_separation',
      detail: `Receipt mixes multiple scaling profiles: ${Array.from(seenProfiles).sort().join(', ')}`,
    });
  }

  // 3. Check full 12x6 = 72 matrix coverage + independent noon_clear & overcast passes
  const missingShots = [];
  let noonClearCount = 0;
  let overcastCount = 0;
  for (const camId of config.camera_order || []) {
    for (const condId of config.condition_order || []) {
      const pairKey = `${camId}__${condId}`;
      if (!seenPairs.has(pairKey)) {
        missingShots.push(pairKey);
      } else if (verifiedPairs.has(pairKey)) {
        if (condId === 'noon_clear') noonClearCount += 1;
        if (condId === 'overcast') overcastCount += 1;
      }
    }
  }

  if (missingShots.length > 0) {
    failures.push({
      id: 'missing_required_delivery_shots',
      category: 'coverage',
      detail: `Missing ${missingShots.length}/${expectedTotal} required shots (first 8: ${missingShots.slice(0, 8).join(', ')})`,
    });
  }

  const cameraCount = (config.camera_order || []).length;
  const noonClearIndependentPass = cameraCount > 0 && noonClearCount === cameraCount;
  const overcastIndependentPass = cameraCount > 0 && overcastCount === cameraCount;

  if (!noonClearIndependentPass) {
    failures.push({
      id: 'noon_clear_independent_pass_failed',
      category: 'independent_condition_pass',
      detail: `noon_clear independent pass incomplete (${noonClearCount}/${cameraCount} cameras verified)`,
    });
  }
  if (!overcastIndependentPass) {
    failures.push({
      id: 'overcast_independent_pass_failed',
      category: 'independent_condition_pass',
      detail: `overcast independent pass incomplete (${overcastCount}/${cameraCount} cameras verified)`,
    });
  }

  // 4. Stale / frozen swapchain check
  if (captures.length >= expectedTotal && uniqueShas.size <= 1) {
    failures.push({
      id: 'identical_png_sha256_across_all_shots',
      category: 'capture_integrity',
      detail: `All ${captures.length} shots produced the exact same PNG SHA-256 (stale swapchain or mocked static image)`,
    });
  }

  const all72Verified =
    verifiedPairs.size === expectedTotal &&
    missingShots.length === 0 &&
    captures.length === expectedTotal;

  const ok =
    failures.length === 0 &&
    spoofedClaims.length === 0 &&
    all72Verified &&
    noonClearIndependentPass &&
    overcastIndependentPass;

  return {
    schema_version: VALIDATOR_SCHEMA_VERSION,
    ok,
    profile: topProfile || null,
    receipt_path: receiptPath || null,
    device: receiptObj.device ?? receiptObj.gpu_device ?? null,
    driver: receiptObj.driver ?? receiptObj.rendering_driver ?? null,
    graphics_api: receiptObj.graphics_api ?? null,
    renderer: receiptObj.renderer ?? receiptObj.rendering_method ?? null,
    total_expected: expectedTotal,
    total_present: captures.length,
    total_verified: verifiedPairs.size,
    unique_png_hashes: uniqueShas.size,
    noon_clear_verified: noonClearCount,
    overcast_verified: overcastCount,
    noon_clear_independent_pass: noonClearIndependentPass,
    overcast_independent_pass: overcastIndependentPass,
    all_72_shots_verified: all72Verified,
    missing_shots: missingShots,
    spoofed_claims: spoofedClaims,
    failures,
    warnings,
  };
}

export function validateDualProfileDeliveryReceipts(options = {}) {
  const nativeReport = validateDeliveryTourReceipt({
    ...options,
    dir: options.nativeDir,
    receiptPath: options.nativeReceiptPath,
    receiptObject: options.nativeReceiptObject,
    expectedProfile: 'native_1080p',
  });
  const playerScalingReport = validateDeliveryTourReceipt({
    ...options,
    dir: options.playerScalingDir,
    receiptPath: options.playerScalingReceiptPath,
    receiptObject: options.playerScalingReceiptObject,
    expectedProfile: 'default_player_scaling',
  });

  const crossFailures = [];
  if (
    options.nativeDir &&
    options.playerScalingDir &&
    path.resolve(options.nativeDir) === path.resolve(options.playerScalingDir)
  ) {
    crossFailures.push({
      id: 'dual_profile_directories_not_separated',
      category: 'profile_separation',
      detail: 'native_1080p and default_player_scaling must use separate output directories',
    });
  }

  return {
    schema_version: VALIDATOR_SCHEMA_VERSION,
    mode: 'dual_profile',
    ok: nativeReport.ok && playerScalingReport.ok && crossFailures.length === 0,
    native_1080p: nativeReport,
    default_player_scaling: playerScalingReport,
    failures: [...crossFailures, ...nativeReport.failures, ...playerScalingReport.failures],
  };
}

function makeMinimalValidPng(seedTag) {
  // Minimal valid PNG signature + deterministic payload bytes for self-check only
  const payload = Buffer.from(`SEED_SELF_CHECK_PNG_${seedTag}_${'x'.repeat(80)}`, 'utf8');
  return Buffer.concat([PNG_MAGIC, payload]);
}

export function runSelfCheck() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-delivery-visual-gate-'));
  try {
    const cfg = loadDeliveryConfig(REPO_ROOT);
    const nativeDir = path.join(tmpDir, 'native_1080p');
    fs.mkdirSync(nativeDir, { recursive: true });

    const captures = [];
    for (const cam of cfg.cameras) {
      for (const cond of cfg.conditions) {
        const shotId = `${cam.id}__${cond.id}`;
        const pngFile = `${shotId}.png`;
        const pngAbs = path.join(nativeDir, pngFile);
        const pngBuf = makeMinimalValidPng(shotId);
        fs.writeFileSync(pngAbs, pngBuf);
        const sha = sha256Buffer(pngBuf);
        captures.push({
          camera_id: shotId,
          tour_camera_id: cam.id,
          base_camera_id: cam.id,
          condition_id: cond.id,
          commit: 'abcdef1234567890',
          build_hash: 'build_sha256_self_check_0001',
          asset_manifest_hash: 'manifest_sha256_self_check_0001',
          device: 'NVIDIA GeForce RTX 4060',
          driver: 'vulkan 1.3.280',
          renderer: 'forward_plus',
          graphics_api: 'vulkan',
          display_server: 'Windows',
          proof_backend: 'godot_native_forward_plus',
          native_godot_forward_plus: true,
          is_mock_test: false,
          viewport: [1920, 1080],
          internal_resolution: [1920, 1080],
          scaling_mode: 'native_1080p',
          tour_profile: 'native_1080p',
          world_seed: cfg.world_seed,
          camera: {
            id: shotId,
            base_camera_id: cam.id,
            pos: cam.pos,
            look_at: cam.look_at,
            fov_deg: cam.fov_deg,
          },
          weather: cond.weather_id,
          time: cond.time_of_day_hours,
          resolved_lighting: {
            lighting_preset: cond.lighting_preset,
            sun_energy: cond.id === 'night' ? 0.0 : 2.4,
            tonemap_mode: 'AGX',
          },
          material_layout_version: 'seed_material_layout_v07',
          resident_tiles: { total: 24, terrain_loaded_tiles: 16, surface_patch_resident: 8 },
          geometry: { draw_calls: 420, primitives: 380000 },
          active_lights: { directional: 1, fixture_active: cond.id === 'night' ? 18 : 2, total: 19 },
          cpu_frame_ms: { median: 6.4, p95: 8.1, sample_count: 12 },
          gpu_frame_ms: { median: 11.2, p95: 13.8, sample_count: 12, verified: true },
          vram_mb: 2480.5,
          screenshot_sha256: sha,
          image_filename: pngFile,
          image_bytes: pngBuf.length,
          post_draw_verified: true,
          is_native_gpu_verified: true,
        });
      }
    }

    const baseReceipt = {
      ok: true,
      status: 'completed',
      tour_id: 'delivery',
      tour_profile: 'native_1080p',
      scaling_mode: 'native_1080p',
      proof_backend: 'godot_native_forward_plus',
      native_godot_forward_plus: true,
      is_native_gpu_verified: true,
      is_mock_test: false,
      device: 'NVIDIA GeForce RTX 4060',
      driver: 'vulkan 1.3.280',
      renderer: 'forward_plus',
      graphics_api: 'vulkan',
      display_server: 'Windows',
      captures_expected: 72,
      captures_completed: 72,
      captures,
    };

    const receiptPath = path.join(nativeDir, 'tour_receipt.json');
    fs.writeFileSync(receiptPath, JSON.stringify(baseReceipt, null, 2));

    const passRes = validateDeliveryTourReceipt({ dir: nativeDir, expectedProfile: 'native_1080p' });
    const dummyReceipt = {
      ...baseReceipt,
      device: 'Dummy/Headless',
      driver: 'dummy',
      proof_backend: 'dummy_headless',
      graphics_api: 'dummy',
    };
    const dummyRes = validateDeliveryTourReceipt({
      receiptObject: dummyReceipt,
      dir: nativeDir,
      expectedProfile: 'native_1080p',
    });

    const mixedCaptures = captures.map((c, idx) =>
      idx === 0 ? { ...c, scaling_mode: 'default_player_scaling', tour_profile: 'default_player_scaling' } : c
    );
    const mixedRes = validateDeliveryTourReceipt({
      receiptObject: { ...baseReceipt, captures: mixedCaptures },
      dir: nativeDir,
      expectedProfile: 'native_1080p',
    });

    const ok = passRes.ok === true && dummyRes.ok === false && mixedRes.ok === false;
    return {
      ok,
      pass_72_shots: passRes.ok,
      rejected_dummy: !dummyRes.ok,
      rejected_mixed_profiles: !mixedRes.ok,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function parseCliArgs(argv) {
  const args = {
    dir: '',
    receipt: '',
    profile: '',
    nativeDir: '',
    playerScalingDir: '',
    requireFiles: true,
    json: false,
    selfCheck: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--dir' && argv[i + 1]) {
      args.dir = argv[++i];
    } else if (tok.startsWith('--dir=')) {
      args.dir = tok.slice('--dir='.length);
    } else if (tok === '--receipt' && argv[i + 1]) {
      args.receipt = argv[++i];
    } else if (tok.startsWith('--receipt=')) {
      args.receipt = tok.slice('--receipt='.length);
    } else if (tok === '--profile' && argv[i + 1]) {
      args.profile = argv[++i];
    } else if (tok.startsWith('--profile=')) {
      args.profile = tok.slice('--profile='.length);
    } else if (tok === '--native-dir' && argv[i + 1]) {
      args.nativeDir = argv[++i];
    } else if (tok.startsWith('--native-dir=')) {
      args.nativeDir = tok.slice('--native-dir='.length);
    } else if (tok === '--player-scaling-dir' && argv[i + 1]) {
      args.playerScalingDir = argv[++i];
    } else if (tok.startsWith('--player-scaling-dir=')) {
      args.playerScalingDir = tok.slice('--player-scaling-dir='.length);
    } else if (tok === '--no-require-files') {
      args.requireFiles = false;
    } else if (tok === '--json') {
      args.json = true;
    } else if (tok === '--self-check') {
      args.selfCheck = true;
    }
  }
  return args;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const cli = parseCliArgs(process.argv.slice(2));
  if (cli.selfCheck) {
    const res = runSelfCheck();
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.ok ? 0 : 1);
  }

  let report;
  if (cli.nativeDir || cli.playerScalingDir) {
    report = validateDualProfileDeliveryReceipts({
      nativeDir: cli.nativeDir,
      playerScalingDir: cli.playerScalingDir,
      requireFiles: cli.requireFiles,
    });
  } else {
    report = validateDeliveryTourReceipt({
      dir: cli.dir,
      receiptPath: cli.receipt,
      expectedProfile: cli.profile || undefined,
      requireFiles: cli.requireFiles,
    });
  }

  if (cli.json) {
    console.log(JSON.stringify(report, null, 2));
  } else if (report.mode === 'dual_profile') {
    console.log(
      `[delivery-visual-gate] ok=${report.ok} native_1080p=${report.native_1080p.total_verified}/${report.native_1080p.total_expected} default_player_scaling=${report.default_player_scaling.total_verified}/${report.default_player_scaling.total_expected} failures=${report.failures.length}`
    );
    for (const f of report.failures.slice(0, 20)) {
      console.error(`  FAIL [${f.category}] ${f.id}: ${f.detail}`);
    }
  } else {
    console.log(
      `[delivery-visual-gate] ok=${report.ok} profile=${report.profile} verified=${report.total_verified}/${report.total_expected} noon_clear=${report.noon_clear_independent_pass} overcast=${report.overcast_independent_pass} failures=${report.failures.length}`
    );
    for (const f of report.failures.slice(0, 20)) {
      console.error(`  FAIL [${f.category}] ${f.id}: ${f.detail}`);
    }
  }

  process.exit(report.ok ? 0 : 1);
}
