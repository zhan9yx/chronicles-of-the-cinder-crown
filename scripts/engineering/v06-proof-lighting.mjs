/**
 * v0.7.0 / v0.6.0 WebGL2 Diagnostic Proof Lighting, 3-Cascade CSM, Screen-Space Depth AO,
 * Linear HDR Pre-Tonemap Aerial Perspective, Multi-Domain Water,
 * and 6-Channel Diagnostic AOV Pipeline (WP-060-B / WP-070-F).
 *
 * Isomorphic ES module:
 *  - Pure math / lighting / frustum / aerial transmittance helpers run directly in Node.js
 *    (consumed by render-v05-desktop-proof.mjs, v06-proof-parity.test.mjs, and v07-proof-fidelity.test.js).
 *  - Three.js GPU rig, shader patchers, and post-processing builders accept `THREE`
 *    and run directly inside the headless Chromium WebGL2 harness.
 *
 * Honest Provenance: Every proof render using this module MUST label its backend as
 * `WebGL2 Reconstruction (Chromium)` alongside the live `GL_RENDERER` string and NEVER
 * claim equivalence to native Godot Forward+.
 */

import {
  PROOF_BACKEND_LABEL as V07_PROOF_BACKEND_LABEL,
  PROOF_SEMANTIC_CLASSES,
  WATER_DOMAIN_PROFILES,
  FORWARD_PLUS_UNSUPPORTED_FEATURES,
  ProofMaterialError,
  resolveProofMaterial,
  collectFidelityWarnings,
  extractUnsupportedFeatures,
  computeMaterialContrastTelemetry,
} from './v07-proof-materials.mjs';

export {
  WATER_DOMAIN_PROFILES,
  FORWARD_PLUS_UNSUPPORTED_FEATURES,
  ProofMaterialError,
  resolveProofMaterial,
  collectFidelityWarnings,
  extractUnsupportedFeatures,
  computeMaterialContrastTelemetry,
};

export const PROOF_BACKEND_LABEL = V07_PROOF_BACKEND_LABEL;

export const PROOF_LIGHTING_MODES = Object.freeze([
  'diagnostic',
  'art_preview',
]);

export const DIAGNOSTIC_MODES = Object.freeze([
  'beauty',
  'albedo',
  'normals',
  'depth',
  'semantic_ids',
  'shadow_ao',
]);

export const DIAGNOSTIC_MODE_INDEX = Object.freeze({
  beauty: 0,
  albedo: 1,
  normals: 2,
  depth: 3,
  semantic_ids: 4,
  shadow_ao: 5,
});

export const SEMANTIC_CLASSES = Object.freeze([
  { id: 0, key: 'sky', label: 'Sky', hex: '#0f172a', rgb: [15, 23, 42] },
  { id: 1, key: 'terrain', label: 'Terrain', hex: '#4d8b31', rgb: [77, 139, 49] },
  { id: 2, key: 'horizon', label: 'Horizon', hex: '#7c6fa8', rgb: [124, 111, 168] },
  { id: 3, key: 'building', label: 'Building', hex: '#e07a3d', rgb: [224, 122, 61] },
  { id: 4, key: 'landmark', label: 'Landmark', hex: '#f4c430', rgb: [244, 196, 48] },
  { id: 5, key: 'masonry_street', label: 'Masonry Street', hex: '#a89f91', rgb: [168, 159, 145] },
  { id: 6, key: 'masonry_wall', label: 'Masonry Wall', hex: '#7a6855', rgb: [122, 104, 85] },
  { id: 7, key: 'foliage_tree', label: 'Foliage Tree', hex: '#1e5631', rgb: [30, 86, 49] },
  { id: 8, key: 'foliage_shrub', label: 'Foliage Shrub', hex: '#65a30d', rgb: [101, 163, 13] },
  { id: 9, key: 'foliage_grass', label: 'Foliage Grass', hex: '#a3e635', rgb: [163, 230, 53] },
  { id: 10, key: 'boulder', label: 'Boulder', hex: '#64748b', rgb: [100, 116, 139] },
  { id: 11, key: 'water', label: 'Water', hex: '#0284c7', rgb: [2, 132, 199] },
  { id: 12, key: 'waterfall', label: 'Waterfall', hex: '#38bdf8', rgb: [56, 189, 248] },
  { id: 13, key: 'prop', label: 'Prop', hex: '#d946ef', rgb: [217, 70, 239] },
  { id: 14, key: 'npc_creature', label: 'NPC / Creature', hex: '#ef4444', rgb: [239, 68, 68] },
]);

export const SEMANTIC_CLASS_BY_KEY = Object.freeze(
  Object.fromEntries(SEMANTIC_CLASSES.map((c) => [c.key, c]))
);

// ============================================================================
// 1. Vector, Color Space & Golden-Hour Lighting Math (Pure JS / Isomorphic)
// ============================================================================

export function srgbChannelToLinear(c) {
  const x = Math.max(0, Math.min(1, Number(c) || 0));
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
}

export function linearChannelToSrgb(c) {
  const x = Math.max(0, Number(c) || 0);
  if (x <= 0.0031308) return 12.92 * x;
  return Math.min(1, 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
}

export function srgbToLinearRgb(rgb) {
  return [
    srgbChannelToLinear(rgb[0]),
    srgbChannelToLinear(rgb[1]),
    srgbChannelToLinear(rgb[2]),
  ];
}

export function linearToSrgbRgb(rgb) {
  return [
    linearChannelToSrgb(rgb[0]),
    linearChannelToSrgb(rgb[1]),
    linearChannelToSrgb(rgb[2]),
  ];
}

export function hexToSrgbRgb(hex) {
  const clean = String(hex || '#ffffff').replace(/^#/, '');
  const full = clean.length === 3
    ? clean.split('').map((ch) => ch + ch).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgbLuminance(rgb) {
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export function dotVec3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function crossVec3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function subVec3(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function addScaledVec3(a, b, s) {
  return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
}

export function lengthVec3(v) {
  return Math.hypot(v[0], v[1], v[2]);
}

export function normalizeVec3(v) {
  const len = Math.hypot(v[0], v[1], v[2]);
  if (len <= 1e-8) return [0, 1, 0];
  return [v[0] / len, v[1] / len, v[2] / len];
}

export function vectorAngleDeg(a, b) {
  const na = normalizeVec3(a);
  const nb = normalizeVec3(b);
  const d = Math.max(-1, Math.min(1, dotVec3(na, nb)));
  return (Math.acos(d) * 180) / Math.PI;
}

/**
 * Godot right-handed world coordinates: +X East, +Y Up, -Z North.
 * Azimuth 0 deg = North (-Z), 90 deg = East (+X), 180 deg = South (+Z), 270 deg = West (-X).
 * Returns unit vector pointing TOWARD the sun.
 */
export function sunDirFromAngles(azimuthDeg, elevationDeg) {
  const az = (Number(azimuthDeg) * Math.PI) / 180;
  const el = (Number(elevationDeg) * Math.PI) / 180;
  const cosEl = Math.cos(el);
  return normalizeVec3([
    Math.sin(az) * cosEl,
    Math.sin(el),
    -Math.cos(az) * cosEl,
  ]);
}

export function computeSunCameraDot(camPos, camTarget, sunDir) {
  const viewDir = normalizeVec3(subVec3(camTarget, camPos));
  const sunN = normalizeVec3(sunDir);
  return dotVec3(viewDir, sunN);
}

/**
 * Computes a guaranteed cross-light / 3-quarter raking golden-hour sun vector for any
 * arbitrary camera pose if a custom shot looks directly away from the canonical world sun.
 */
export function computeGoldenHourRakingSun(camPos, camTarget, opts = {}) {
  const azOffsetDeg = Number.isFinite(opts.azimuthOffsetDeg) ? opts.azimuthOffsetDeg : 76;
  const elevationDeg = Number.isFinite(opts.elevationDeg) ? opts.elevationDeg : 20.0;
  const fwd = subVec3(camTarget, camPos);
  const fh = normalizeVec3([fwd[0], 0, fwd[2]]);
  const right = normalizeVec3([-fh[2], 0, fh[0]]);
  const azRad = (azOffsetDeg * Math.PI) / 180;
  const elRad = (elevationDeg * Math.PI) / 180;
  const horiz = normalizeVec3([
    fh[0] * Math.cos(azRad) + right[0] * Math.sin(azRad),
    0,
    fh[2] * Math.cos(azRad) + right[2] * Math.sin(azRad),
  ]);
  return normalizeVec3([
    horiz[0] * Math.cos(elRad),
    Math.sin(elRad),
    horiz[2] * Math.cos(elRad),
  ]);
}

// ============================================================================
// 2. Canonical Golden-Hour Lighting Preset (Aligned with WP-060-D LightingFrame)
// ============================================================================

export const CSM_CASCADE_SPLITS_M = Object.freeze([45, 180, 750]);

const CANONICAL_SUN_AZIMUTH_DEG = 88.0;
const CANONICAL_SUN_ELEVATION_DEG = 21.5;
const CANONICAL_SUN_DIR = Object.freeze(
  sunDirFromAngles(CANONICAL_SUN_AZIMUTH_DEG, CANONICAL_SUN_ELEVATION_DEG)
);

export const GOLDEN_HOUR_LIGHTING_PRESET = Object.freeze({
  id: 'golden_hour_v06_canonical',
  schemaVersion: 1,
  backend: PROOF_BACKEND_LABEL,
  sun: Object.freeze({
    azimuthDeg: CANONICAL_SUN_AZIMUTH_DEG,
    elevationDeg: CANONICAL_SUN_ELEVATION_DEG,
    dir: CANONICAL_SUN_DIR,
    colorHex: '#ffd9a6',
    colorSrgb: Object.freeze(hexToSrgbRgb('#ffd9a6')),
    intensity: 3.45,
  }),
  hemisphere: Object.freeze({
    skyColorHex: '#7fa6cf',
    skyColorSrgb: Object.freeze(hexToSrgbRgb('#7fa6cf')),
    groundColorHex: '#3b322a',
    groundColorSrgb: Object.freeze(hexToSrgbRgb('#3b322a')),
    intensity: 0.34,
  }),
  fillLight: Object.freeze({
    enabled: false,
    intensity: 0.0,
  }),
  environment: Object.freeze({
    intensity: 0.28,
    sunDir: CANONICAL_SUN_DIR,
    skyHorizonSrgb: Object.freeze([0.76, 0.78, 0.84]),
    skyMidSrgb: Object.freeze([0.32, 0.52, 0.78]),
    skyZenithSrgb: Object.freeze([0.11, 0.25, 0.52]),
    groundBounceSrgb: Object.freeze([0.23, 0.195, 0.165]),
  }),
  shadows: Object.freeze({
    cascades: 3,
    splitsM: CSM_CASCADE_SPLITS_M,
    blendMarginsM: Object.freeze([5.0, 18.0, 80.0]),
    mapSize: 2048,
    biases: Object.freeze([-0.00018, -0.00038, -0.00078]),
    normalBiases: Object.freeze([0.024, 0.085, 0.28]),
    radii: Object.freeze([1.5, 1.9, 2.3]),
    casterPullBackM: Object.freeze([360, 560, 960]),
  }),
  ao: Object.freeze({
    enabled: true,
    samples: 16,
    nearRadiusM: 1.15,
    farRadiusM: 4.2,
    intensity: 1.05,
    power: 1.2,
    minFloor: 0.28,
    fadeStartM: 135.0,
    fadeEndM: 420.0,
    directLightAffect: 0.22,
  }),
  aerial: Object.freeze({
    enabled: true,
    stage: 'pre_tonemap_linear_hdr',
    beta0: 0.00028,
    scaleHeightM: 320.0,
    nearStartM: 165.0,
    valleyScaleRatio: 0.28,
    valleyBetaScale: 0.42,
    airColorSrgb: Object.freeze([0.58, 0.73, 0.90]),
    sunInscatterSrgb: Object.freeze([1.0, 0.81, 0.56]),
    daylight: 1.0,
  }),
  tonemap: Object.freeze({
    operator: 'AgX',
    exposure: 1.14,
    contrast: 1.03,
    saturation: 1.05,
  }),
  water: Object.freeze({
    f0: 0.02,
    absorptionRgb: Object.freeze([0.42, 0.11, 0.065]),
    shallowSrgb: Object.freeze([0.09, 0.40, 0.45]),
    deepSrgb: Object.freeze([0.02, 0.10, 0.19]),
    foamDepthM: 1.35,
    planarReflectionEnabled: true,
    planarReflectionScale: 0.5,
    planarWaterY: 0.0,
    receiveShadows: true,
  }),
});

function srgbRgbToHex(rgb) {
  const clampByte = (v) => Math.max(0, Math.min(255, Math.round((Number(v) || 0) * 255)));
  const r = clampByte(rgb[0]).toString(16).padStart(2, '0');
  const g = clampByte(rgb[1]).toString(16).padStart(2, '0');
  const b = clampByte(rgb[2]).toString(16).padStart(2, '0');
  return `#${r}${g}${b}`;
}

function parseRgbSrgb(raw, fallback) {
  if (typeof raw === 'string' && raw.trim().startsWith('#')) {
    return hexToSrgbRgb(raw);
  }
  if (Array.isArray(raw) && raw.length >= 3) {
    const vals = [Number(raw[0]), Number(raw[1]), Number(raw[2])];
    if (vals.every((v) => Number.isFinite(v))) {
      return vals.map((v) => Math.max(0, Math.min(1, v)));
    }
  }
  if (raw && typeof raw === 'object' && Number.isFinite(raw.r) && Number.isFinite(raw.g) && Number.isFinite(raw.b)) {
    return [
      Math.max(0, Math.min(1, Number(raw.r))),
      Math.max(0, Math.min(1, Number(raw.g))),
      Math.max(0, Math.min(1, Number(raw.b))),
    ];
  }
  return [...fallback];
}

function mapGodotTonemapOperator(rawMode, rawOperator) {
  if (typeof rawOperator === 'string' && rawOperator.trim()) {
    const op = rawOperator.trim();
    if (/agx/i.test(op)) return 'AgX';
    if (/aces/i.test(op)) return 'ACES';
    if (/linear/i.test(op)) return 'Linear';
    if (/filmic/i.test(op)) return 'Filmic';
    if (/reinhard/i.test(op)) return 'Reinhard';
    return op;
  }
  if (Number.isFinite(Number(rawMode))) {
    const m = Number(rawMode);
    if (m === 0) return 'Linear';
    if (m === 1) return 'Reinhard';
    if (m === 2) return 'Filmic';
    if (m === 3) return 'ACES';
    if (m === 4) return 'AgX';
  }
  return 'AgX';
}

function computeDiagnosticSplitsFromMaxDist(maxDistM) {
  const farDist = Math.max(60, Math.min(1200, Number(maxDistM) || 750));
  const nearDist = Math.max(20, Math.min(60, Math.round(farDist * 0.06)));
  const midDist = Math.max(nearDist + 40, Math.min(240, Math.round(farDist * 0.24)));
  return [nearDist, midDist, farDist];
}

/**
 * Authoritative v0.7.0 Proof Lighting Resolver (WP-070-F).
 *
 * Modes:
 *  - `diagnostic` (DEFAULT): Inherits actual snapshot `effective_lighting` (or legacy
 *    `lighting_frame` / `sun_dir`) UNMODIFIED. Strictly FORBIDS auto-rotating the sun
 *    or imposing golden-hour artistic overrides.
 *  - `art_preview` (EXPLICIT ONLY): Applies the fixed golden-hour artistic preset and
 *    explicitly tags the output as artistic preview (`isArtPreview: true`).
 */
export function resolveProofLighting(snapshot = {}, mode = 'diagnostic', options = {}) {
  const normalizedMode = (mode === undefined || mode === null || mode === '')
    ? 'diagnostic'
    : String(mode).trim().toLowerCase();
  if (!PROOF_LIGHTING_MODES.includes(normalizedMode)) {
    throw new Error(
      `Invalid proof lighting mode "${mode}"; expected one of: ${PROOF_LIGHTING_MODES.join(', ')}`
    );
  }

  const snap = (snapshot && typeof snapshot === 'object') ? snapshot : {};
  const opts = (options && typeof options === 'object') ? options : {};
  const base = GOLDEN_HOUR_LIGHTING_PRESET;
  const unsupportedFeatures = extractUnsupportedFeatures(snap);

  const snapCam = snap.camera || snap.camera_pose || null;
  const camPos = opts.camPos || snapCam?.pos || snapCam?.position || null;
  const camTarget = opts.camTarget || snapCam?.look_at || snapCam?.target || snapCam?.lookAt || null;

  const effLight = snap.effective_lighting || null;
  const legacyLight = snap.lighting_frame || snap.lighting || snap.capture_provenance?.lighting_frame || snap.lighting_and_atmosphere || null;
  const rawLight = effLight || legacyLight || {};
  const rawAerial = snap.aerial_uniforms || rawLight.aerial_uniforms || rawLight.aerial || rawLight.fog || null;

  // --------------------------------------------------------------------------
  // Mode 1: EXPLICIT Artistic Preview (`art_preview`)
  // --------------------------------------------------------------------------
  if (normalizedMode === 'art_preview') {
    const honorSnapshotSun = Boolean(opts.honorSnapshotSun);
    const snapSunRaw = rawLight.sun_dir || rawLight.sun?.dir || snap.sun_dir || null;
    let sunDir = [...base.sun.dir];
    let sunSource = 'art_preview_golden_hour';
    let sunAutoRotated = false;

    if (Array.isArray(opts.sunDirOverride) && opts.sunDirOverride.length === 3) {
      sunDir = normalizeVec3(opts.sunDirOverride);
      sunSource = 'explicit_override';
    } else if (honorSnapshotSun && Array.isArray(snapSunRaw) && snapSunRaw.length === 3) {
      sunDir = normalizeVec3(snapSunRaw);
      sunSource = 'snapshot_lighting_frame';
    } else if (Array.isArray(snapSunRaw) && snapSunRaw.length === 3) {
      const cand = normalizeVec3(snapSunRaw);
      const candElevDeg = (Math.asin(Math.max(-1, Math.min(1, cand[1]))) * 180) / Math.PI;
      const candDot = (camPos && camTarget) ? computeSunCameraDot(camPos, camTarget, cand) : 0.2;
      if (candElevDeg >= 10.0 && candElevDeg <= 28.0 && candDot >= -0.28 && candDot <= 0.72) {
        sunDir = cand;
        sunSource = 'snapshot_lighting_frame_golden';
      }
    }

    // Camera-raking sun rotation is strictly restricted to art_preview mode!
    if (camPos && camTarget && !honorSnapshotSun && !opts.sunDirOverride) {
      const dot = computeSunCameraDot(camPos, camTarget, sunDir);
      if (dot < -0.28 || dot > 0.76) {
        sunDir = computeGoldenHourRakingSun(camPos, camTarget, {
          azimuthOffsetDeg: 76,
          elevationDeg: base.sun.elevationDeg,
        });
        sunSource = 'art_preview_camera_raking_guardrail';
        sunAutoRotated = true;
      }
    }

    const sunElevDeg = (Math.asin(Math.max(-1, Math.min(1, sunDir[1]))) * 180) / Math.PI;
    const sunAzDeg = ((Math.atan2(sunDir[0], -sunDir[2]) * 180) / Math.PI + 360) % 360;
    const sunCamDot = (camPos && camTarget) ? computeSunCameraDot(camPos, camTarget, sunDir) : null;

    const aerialBeta0 = Number.isFinite(opts.aerialBeta0)
      ? Number(opts.aerialBeta0)
      : (Number.isFinite(rawAerial?.aerial_beta0 ?? rawAerial?.beta0)
        ? Math.min(Number(rawAerial.aerial_beta0 ?? rawAerial.beta0), 0.00034)
        : base.aerial.beta0);
    const aerialNearStartM = Number.isFinite(opts.aerialNearStartM)
      ? Number(opts.aerialNearStartM)
      : (Number.isFinite(rawAerial?.aerial_near_start_m ?? rawAerial?.near_start_m)
        ? Number(rawAerial.aerial_near_start_m ?? rawAerial.near_start_m)
        : base.aerial.nearStartM);
    const aerialScaleHeightM = Number.isFinite(opts.aerialScaleHeightM)
      ? Number(opts.aerialScaleHeightM)
      : (Number.isFinite(rawAerial?.aerial_scale_height_m ?? rawAerial?.scale_height_m)
        ? Number(rawAerial.aerial_scale_height_m ?? rawAerial.scale_height_m)
        : base.aerial.scaleHeightM);
    const airColorSrgb = parseRgbSrgb(rawAerial?.aerial_air_color || rawAerial?.air_color, base.aerial.airColorSrgb);
    const sunInscatterSrgb = parseRgbSrgb(rawAerial?.aerial_sun_inscatter_color || rawAerial?.sun_inscatter_color, base.aerial.sunInscatterSrgb);

    return {
      id: base.id,
      schemaVersion: 2,
      mode: 'art_preview',
      isArtPreview: true,
      artPreviewLabel: 'Artistic Preview (Golden-Hour Override - NOT diagnostic snapshot lighting)',
      backend: PROOF_BACKEND_LABEL,
      isNativeGodotForwardPlus: false,
      forwardPlusEquivalent: false,
      lightingSource: 'art_preview_preset',
      sunSource,
      sunAutoRotated,
      autoRotateForbidden: false,
      sunCamDot,
      sun: {
        ...base.sun,
        dir: sunDir,
        azimuthDeg: sunAzDeg,
        elevationDeg: sunElevDeg,
        colorLinear: srgbToLinearRgb(base.sun.colorSrgb),
      },
      hemisphere: {
        ...base.hemisphere,
        skyColorLinear: srgbToLinearRgb(base.hemisphere.skyColorSrgb),
        groundColorLinear: srgbToLinearRgb(base.hemisphere.groundColorSrgb),
      },
      fillLight: { ...base.fillLight },
      environment: {
        ...base.environment,
        sunDir: [...sunDir],
        skyHorizonLinear: srgbToLinearRgb(base.environment.skyHorizonSrgb),
        skyMidLinear: srgbToLinearRgb(base.environment.skyMidSrgb),
        skyZenithLinear: srgbToLinearRgb(base.environment.skyZenithSrgb),
        groundBounceLinear: srgbToLinearRgb(base.environment.groundBounceSrgb),
      },
      shadows: {
        ...base.shadows,
        enabled: true,
        splitsM: [...base.shadows.splitsM],
        blendMarginsM: [...base.shadows.blendMarginsM],
        biases: [...base.shadows.biases],
        normalBiases: [...base.shadows.normalBiases],
        radii: [...base.shadows.radii],
        casterPullBackM: [...base.shadows.casterPullBackM],
      },
      ao: { ...base.ao },
      aerial: {
        ...base.aerial,
        beta0: aerialBeta0,
        nearStartM: aerialNearStartM,
        scaleHeightM: aerialScaleHeightM,
        airColorSrgb,
        airColorLinear: srgbToLinearRgb(airColorSrgb),
        sunInscatterSrgb,
        sunInscatterLinear: srgbToLinearRgb(sunInscatterSrgb),
      },
      tonemap: {
        ...base.tonemap,
        exposure: Number.isFinite(opts.exposure) ? Number(opts.exposure) : base.tonemap.exposure,
      },
      water: {
        ...base.water,
        shallowLinear: srgbToLinearRgb(base.water.shallowSrgb),
        deepLinear: srgbToLinearRgb(base.water.deepSrgb),
      },
      unsupportedFeatures,
      warnings: [
        {
          code: 'ART_PREVIEW_MODE_ACTIVE',
          severity: 'warning',
          message: 'art_preview mode overrides snapshot lighting with fixed golden-hour preset.',
        },
      ],
    };
  }

  // --------------------------------------------------------------------------
  // Mode 2: Honest Diagnostic Mode (`diagnostic`, DEFAULT)
  // Inherits snapshot effective_lighting unmodified; NEVER auto-rotates sun!
  // --------------------------------------------------------------------------
  const warnings = [];
  let lightingSource = 'diagnostic_missing_lighting_fallback';
  if (effLight) {
    lightingSource = 'snapshot_effective_lighting';
  } else if (legacyLight) {
    lightingSource = 'snapshot_lighting_frame';
    warnings.push({
      code: 'LEGACY_SNAPSHOT_MISSING_EFFECTIVE_LIGHTING',
      severity: 'warning',
      message: 'Snapshot lacks v0.7 effective_lighting; inheriting legacy lighting_frame.',
    });
  } else if (Array.isArray(snap.sun_dir) && snap.sun_dir.length === 3) {
    lightingSource = 'snapshot_top_level_sun_dir';
    warnings.push({
      code: 'LEGACY_SNAPSHOT_MISSING_EFFECTIVE_LIGHTING',
      severity: 'warning',
      message: 'Snapshot only provided top-level sun_dir; inheriting sun_dir with neutral diagnostic defaults.',
    });
  } else {
    warnings.push({
      code: 'MISSING_SNAPSHOT_LIGHTING',
      severity: 'warning',
      message: 'Snapshot provided no lighting metadata; using neutral diagnostic fallback.',
    });
  }

  const sunObj = (rawLight.sun && typeof rawLight.sun === 'object') ? rawLight.sun : {};
  const ambObj = (rawLight.ambient && typeof rawLight.ambient === 'object') ? rawLight.ambient : {};
  const skyObj = (rawLight.sky && typeof rawLight.sky === 'object') ? rawLight.sky : {};
  const fogObj = (rawLight.fog && typeof rawLight.fog === 'object') ? rawLight.fog : {};
  const shadowObj = (rawLight.shadows && typeof rawLight.shadows === 'object') ? rawLight.shadows : {};
  const giObj = (rawLight.gi && typeof rawLight.gi === 'object') ? rawLight.gi : {};
  const tmObj = (rawLight.tonemap && typeof rawLight.tonemap === 'object') ? rawLight.tonemap : {};

  // Sun direction: strictly inherited unmodified from snapshot (NEVER auto-rotated!)
  const rawSunDir = sunObj.dir || rawLight.sun_dir || snap.sun_dir || null;
  const sunDir = (Array.isArray(rawSunDir) && rawSunDir.length === 3)
    ? normalizeVec3(rawSunDir)
    : normalizeVec3([0.5, 0.7, 0.5]);
  const sunElevDeg = (Math.asin(Math.max(-1, Math.min(1, sunDir[1]))) * 180) / Math.PI;
  const sunAzDeg = ((Math.atan2(sunDir[0], -sunDir[2]) * 180) / Math.PI + 360) % 360;
  const sunCamDot = (camPos && camTarget) ? computeSunCameraDot(camPos, camTarget, sunDir) : null;

  // Cross-check aerial_sun_dir divergence (> 0.1 deg)
  const rawAerialSunDir = rawAerial?.aerial_sun_dir || rawAerial?.sun_dir || null;
  if (Array.isArray(rawAerialSunDir) && rawAerialSunDir.length === 3) {
    const errDeg = vectorAngleDeg(sunDir, rawAerialSunDir);
    if (errDeg > 0.1) {
      warnings.push({
        code: 'AERIAL_SUN_DIR_MISMATCH',
        severity: 'warning',
        message: `Snapshot aerial_sun_dir differs from main sun_dir by ${errDeg.toFixed(2)} deg; diagnostic mode enforces single authoritative sun_dir.`,
        angleDeg: Number(errDeg.toFixed(3)),
      });
    }
  }

  // Sun color & intensity directly from snapshot
  const sunColorSrgb = parseRgbSrgb(sunObj.color || rawLight.sun_color, [1.0, 0.96, 0.90]);
  const sunColorHex = srgbRgbToHex(sunColorSrgb);
  const rawSunEnergy = sunObj.energy ?? sunObj.intensity ?? rawLight.sun_energy ?? rawLight.sun_intensity;
  const sunIntensity = Number.isFinite(Number(rawSunEnergy)) ? Math.max(0, Number(rawSunEnergy)) : 2.6;

  // Ambient / Hemisphere / Sky directly from snapshot
  const skyTopSrgb = parseRgbSrgb(skyObj.top_color || rawLight.sky_top_color, [0.16, 0.34, 0.65]);
  const skyHorizonSrgb = parseRgbSrgb(skyObj.horizon_color || rawLight.sky_horizon_color, [0.68, 0.76, 0.86]);
  const skyMidSrgb = parseRgbSrgb(
    skyObj.mid_color || rawLight.sky_mid_color,
    [
      skyTopSrgb[0] * 0.55 + skyHorizonSrgb[0] * 0.45,
      skyTopSrgb[1] * 0.55 + skyHorizonSrgb[1] * 0.45,
      skyTopSrgb[2] * 0.55 + skyHorizonSrgb[2] * 0.45,
    ]
  );
  const groundBottomSrgb = parseRgbSrgb(skyObj.ground_bottom_color || rawLight.ground_bottom_color, [0.14, 0.13, 0.12]);
  const groundHorizonSrgb = parseRgbSrgb(skyObj.ground_horizon_color || rawLight.ground_horizon_color, [0.40, 0.36, 0.31]);
  const ambientColorSrgb = parseRgbSrgb(ambObj.color || rawLight.ambient_color, skyMidSrgb);

  const rawAmbEnergy = ambObj.energy ?? rawLight.ambient_energy;
  const ambientEnergy = Number.isFinite(Number(rawAmbEnergy)) ? Math.max(0, Number(rawAmbEnergy)) : 0.42;
  const rawSkyContrib = ambObj.sky_contribution ?? skyObj.sky_contribution ?? rawLight.ambient_sky_contribution;
  const skyContribution = Number.isFinite(Number(rawSkyContrib)) ? Math.max(0, Math.min(1, Number(rawSkyContrib))) : 0.72;
  const envIntensity = Math.max(0.05, Number((ambientEnergy * Math.max(0.25, skyContribution)).toFixed(4)));

  // Fog / Aerial directly from snapshot (no silent beta0 clamp!)
  const hasExplicitAerialEnabled = (rawAerial?.aerial_fog_enabled !== undefined || rawAerial?.enabled !== undefined);
  const snapshotAerialFogEnabled = hasExplicitAerialEnabled
    ? Boolean(rawAerial.aerial_fog_enabled ?? rawAerial.enabled)
    : Boolean(fogObj.enabled ?? rawLight.fog_enabled ?? true);
  const volumetricFogEnabled = Boolean(fogObj.volumetric_enabled ?? rawLight.volumetric_fog_enabled ?? false);
  const fogEnabled = Boolean(fogObj.enabled ?? rawLight.fog_enabled ?? false);
  const aerialBeta0 = Number.isFinite(Number(rawAerial?.aerial_beta0 ?? rawAerial?.beta0 ?? rawLight.fog_density))
    ? Math.max(0, Number(rawAerial?.aerial_beta0 ?? rawAerial?.beta0 ?? rawLight.fog_density))
    : 0.00026;
  const aerialNearStartM = Number.isFinite(Number(rawAerial?.aerial_near_start_m ?? rawAerial?.near_start_m))
    ? Math.max(0, Number(rawAerial.aerial_near_start_m ?? rawAerial.near_start_m))
    : 180.0;
  const aerialScaleHeightM = Number.isFinite(Number(rawAerial?.aerial_scale_height_m ?? rawAerial?.scale_height_m))
    ? Math.max(10, Number(rawAerial.aerial_scale_height_m ?? rawAerial.scale_height_m))
    : 320.0;
  const airColorSrgb = parseRgbSrgb(rawAerial?.aerial_air_color || rawAerial?.air_color || fogObj.color || rawLight.fog_color, skyHorizonSrgb);
  const sunInscatterSrgb = parseRgbSrgb(rawAerial?.aerial_sun_inscatter_color || rawAerial?.sun_inscatter_color, sunColorSrgb);
  const daylight = Number.isFinite(Number(rawLight.daylight_factor ?? rawAerial?.daylight))
    ? Math.max(0, Math.min(1, Number(rawLight.daylight_factor ?? rawAerial?.daylight)))
    : 1.0;

  // Shadows directly from snapshot
  const shadowsEnabled = (shadowObj.enabled ?? rawLight.sun_shadow_enabled) !== undefined
    ? Boolean(shadowObj.enabled ?? rawLight.sun_shadow_enabled)
    : true;
  const nativeShadowMaxDistM = Number.isFinite(Number(shadowObj.max_distance_m ?? rawLight.sun_shadow_max_distance_m))
    ? Number(shadowObj.max_distance_m ?? rawLight.sun_shadow_max_distance_m)
    : 750;
  const splitsM = computeDiagnosticSplitsFromMaxDist(nativeShadowMaxDistM);
  const nativeShadowAtlasSize = Number(shadowObj.atlas_size ?? rawLight.directional_shadow_size ?? 2048);
  const proxyShadowMapSize = Math.min(2048, Math.max(512, nativeShadowAtlasSize || 2048));

  // AO & GI flags from snapshot
  const ssaoEnabled = (giObj.ssao_enabled ?? rawLight.ssao_enabled) !== undefined
    ? Boolean(giObj.ssao_enabled ?? rawLight.ssao_enabled)
    : true;

  // Tonemap directly from snapshot
  const tonemapOperator = mapGodotTonemapOperator(
    tmObj.mode ?? rawLight.tonemap_mode,
    tmObj.operator ?? rawLight.tonemap_operator
  );
  const exposure = Number.isFinite(Number(tmObj.exposure ?? rawLight.tonemap_exposure))
    ? Number(tmObj.exposure ?? rawLight.tonemap_exposure)
    : 1.0;
  const contrast = Number.isFinite(Number(tmObj.contrast ?? rawLight.adjustment_contrast))
    ? Number(tmObj.contrast ?? rawLight.adjustment_contrast)
    : 1.0;
  const saturation = Number.isFinite(Number(tmObj.saturation ?? rawLight.adjustment_saturation))
    ? Number(tmObj.saturation ?? rawLight.adjustment_saturation)
    : 1.0;

  return {
    id: 'diagnostic_snapshot_inherited',
    schemaVersion: 2,
    mode: 'diagnostic',
    isArtPreview: false,
    artPreviewLabel: null,
    backend: PROOF_BACKEND_LABEL,
    isNativeGodotForwardPlus: false,
    forwardPlusEquivalent: false,
    lightingSource,
    sunSource: lightingSource,
    sunAutoRotated: false,
    autoRotateForbidden: true,
    sunCamDot,
    snapshotPresetId: rawLight.preset_id || null,
    qualityTier: rawLight.quality_tier || snap.camera?.expected_tier || snap.provenance?.quality_tier || null,
    sun: {
      azimuthDeg: sunAzDeg,
      elevationDeg: sunElevDeg,
      dir: sunDir,
      colorHex: sunColorHex,
      colorSrgb: sunColorSrgb,
      colorLinear: srgbToLinearRgb(sunColorSrgb),
      intensity: sunIntensity,
    },
    hemisphere: {
      skyColorHex: srgbRgbToHex(ambientColorSrgb),
      skyColorSrgb: ambientColorSrgb,
      skyColorLinear: srgbToLinearRgb(ambientColorSrgb),
      groundColorHex: srgbRgbToHex(groundHorizonSrgb),
      groundColorSrgb: groundHorizonSrgb,
      groundColorLinear: srgbToLinearRgb(groundHorizonSrgb),
      intensity: ambientEnergy,
      skyContribution,
    },
    fillLight: {
      enabled: false,
      intensity: 0.0,
    },
    environment: {
      intensity: envIntensity,
      sunDir: [...sunDir],
      skyHorizonSrgb,
      skyMidSrgb,
      skyZenithSrgb: skyTopSrgb,
      groundBounceSrgb: groundBottomSrgb,
      skyHorizonLinear: srgbToLinearRgb(skyHorizonSrgb),
      skyMidLinear: srgbToLinearRgb(skyMidSrgb),
      skyZenithLinear: srgbToLinearRgb(skyTopSrgb),
      groundBounceLinear: srgbToLinearRgb(groundBottomSrgb),
    },
    shadows: {
      ...base.shadows,
      enabled: shadowsEnabled,
      cascades: 3,
      splitsM,
      blendMarginsM: [
        Number((splitsM[0] * 0.12).toFixed(2)),
        Number((splitsM[1] * 0.10).toFixed(2)),
        Number((splitsM[2] * 0.10).toFixed(2)),
      ],
      mapSize: proxyShadowMapSize,
      nativeShadowMaxDistanceM: nativeShadowMaxDistM,
      nativeShadowAtlasSize,
      nativeShadowSplits: Number(shadowObj.cascades ?? rawLight.directional_shadow_splits ?? (Number(rawLight.sun_shadow_mode) === 2 ? 4 : 1)),
      biases: [...base.shadows.biases],
      normalBiases: [...base.shadows.normalBiases],
      radii: [...base.shadows.radii],
      casterPullBackM: [...base.shadows.casterPullBackM],
    },
    ao: {
      ...base.ao,
      enabled: ssaoEnabled,
    },
    aerial: {
      ...base.aerial,
      enabled: snapshotAerialFogEnabled,
      snapshotAerialFogEnabled,
      snapshotFogEnabled: fogEnabled,
      snapshotVolumetricFogEnabled: volumetricFogEnabled,
      snapshotVolumetricFogDensity: Number(fogObj.volumetric_density ?? rawLight.volumetric_fog_density ?? 0),
      beta0: aerialBeta0,
      nearStartM: aerialNearStartM,
      scaleHeightM: aerialScaleHeightM,
      airColorSrgb,
      airColorLinear: srgbToLinearRgb(airColorSrgb),
      sunInscatterSrgb,
      sunInscatterLinear: srgbToLinearRgb(sunInscatterSrgb),
      daylight,
    },
    tonemap: {
      operator: tonemapOperator,
      exposure,
      contrast,
      saturation,
    },
    water: {
      ...base.water,
      shallowLinear: srgbToLinearRgb(base.water.shallowSrgb),
      deepLinear: srgbToLinearRgb(base.water.deepSrgb),
    },
    nativeFeatures: {
      ssao_enabled: ssaoEnabled,
      ssil_enabled: Boolean(giObj.ssil_enabled ?? rawLight.ssil_enabled ?? false),
      sdfgi_enabled: Boolean(giObj.sdfgi_enabled ?? rawLight.sdfgi_enabled ?? false),
      volumetric_fog_enabled: volumetricFogEnabled,
      ssr_enabled: Boolean(giObj.ssr_enabled ?? rawLight.ssr_enabled ?? false),
      glow_enabled: Boolean(rawLight.glow_enabled ?? false),
    },
    unsupportedFeatures,
    warnings,
  };
}

/**
 * Legacy v0.6 compatibility wrapper.
 * - When `options.mode === 'diagnostic'`, delegates directly to `resolveProofLighting(snapshot, 'diagnostic')`.
 * - Otherwise preserves v0.6 art-preview golden-hour behavior for legacy tests.
 */
export function resolveLightingFrame(options = {}) {
  if (options && options.mode === 'diagnostic') {
    const snap = options.snapshot || {
      effective_lighting: options.effectiveLighting || null,
      lighting_frame: options.snapshotLighting || null,
      aerial_uniforms: options.snapshotAerial || null,
    };
    return resolveProofLighting(snap, 'diagnostic', options);
  }
  const snap = options.snapshot || {
    lighting_frame: options.snapshotLighting || null,
    aerial_uniforms: options.snapshotAerial || null,
  };
  return resolveProofLighting(snap, 'art_preview', options);
}

/**
 * Analytical physically-based lit-to-shadow luminance ratio estimator for a diffuse
 * stone/plaster surface under a resolved LightingFrame.
 * Used both as a preset sanity gate and in parity unit tests.
 */
export function estimateLitToShadowRatio(frame, surfaceNormal = [0, 1, 0]) {
  const n = normalizeVec3(surfaceNormal);
  const sunN = normalizeVec3(frame.sun.dir);
  const ndl = Math.max(0, dotVec3(n, sunN));

  const sunLin = frame.sun.colorLinear || srgbToLinearRgb(frame.sun.colorSrgb);
  const skyLin = frame.hemisphere.skyColorLinear || srgbToLinearRgb(frame.hemisphere.skyColorSrgb);
  const gndLin = frame.hemisphere.groundColorLinear || srgbToLinearRgb(frame.hemisphere.groundColorSrgb);

  const hemiT = 0.5 * n[1] + 0.5;
  const hemiIrr = [
    (gndLin[0] * (1 - hemiT) + skyLin[0] * hemiT) * frame.hemisphere.intensity,
    (gndLin[1] * (1 - hemiT) + skyLin[1] * hemiT) * frame.hemisphere.intensity,
    (gndLin[2] * (1 - hemiT) + skyLin[2] * hemiT) * frame.hemisphere.intensity,
  ];

  // PMREM diffuse sky irradiance approximation matching Three.js Lambertian IBL
  const skyMidLin = frame.environment.skyMidLinear || srgbToLinearRgb(frame.environment.skyMidSrgb);
  const iblWeight = frame.environment.intensity * (0.28 + 0.24 * hemiT);
  const iblIrr = [
    skyMidLin[0] * iblWeight,
    skyMidLin[1] * iblWeight,
    skyMidLin[2] * iblWeight,
  ];

  const fillIrr = frame.fillLight?.enabled ? frame.fillLight.intensity * 0.45 : 0;

  const shadowIrr = [
    hemiIrr[0] + iblIrr[0] + fillIrr,
    hemiIrr[1] + iblIrr[1] + fillIrr,
    hemiIrr[2] + iblIrr[2] + fillIrr,
  ];
  const directIrr = [
    sunLin[0] * frame.sun.intensity * ndl,
    sunLin[1] * frame.sun.intensity * ndl,
    sunLin[2] * frame.sun.intensity * ndl,
  ];
  const litIrr = [
    shadowIrr[0] + directIrr[0],
    shadowIrr[1] + directIrr[1],
    shadowIrr[2] + directIrr[2],
  ];

  const shadowLuma = Math.max(1e-5, rgbLuminance(shadowIrr));
  const litLuma = rgbLuminance(litIrr);
  return {
    ndl,
    litLuma,
    shadowLuma,
    ratio: litLuma / shadowLuma,
  };
}

// ============================================================================
// 3. Linear HDR Pre-Tonemap Aerial Perspective (CPU Reference + Exact GLSL)
// ============================================================================

export function seedAerialAvgExp(u) {
  if (Math.abs(u) > 0.001) return (1.0 - Math.exp(-u)) / u;
  const u2 = u * u;
  return 1.0 - 0.5 * u + u2 * 0.16666667 - (u2 * u) * 0.04166667;
}

function clamp01(x) {
  return x < 0 ? 0 : (x > 1 ? 1 : x);
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 1e-8));
  return t * t * (3 - 2 * t);
}

/**
 * Evaluates exact height-exponential optical depth and transmittance T(d, h)
 * matching our pre-tonemap linear HDR GLSL shader 1:1.
 * Guaranteed monotonically non-increasing in distance d for fixed ray direction.
 */
export function evaluateLinearAerialTransmittance({
  camPos,
  worldPos,
  beta0 = GOLDEN_HOUR_LIGHTING_PRESET.aerial.beta0,
  scaleHeightM = GOLDEN_HOUR_LIGHTING_PRESET.aerial.scaleHeightM,
  nearStartM = GOLDEN_HOUR_LIGHTING_PRESET.aerial.nearStartM,
  valleyScaleRatio = GOLDEN_HOUR_LIGHTING_PRESET.aerial.valleyScaleRatio,
  valleyBetaScale = GOLDEN_HOUR_LIGHTING_PRESET.aerial.valleyBetaScale,
}) {
  const delta = subVec3(worldPos, camPos);
  const dist = lengthVec3(delta);
  const d0 = Math.max(nearStartM, 0.0);
  const dEff = Math.max(dist - d0, 0.0);
  if (dEff <= 0.01 || beta0 <= 1e-7) {
    return { dist, dEff, tauMain: 0, tauValley: 0, valleyMist: 0, transmittance: 1.0 };
  }

  const hScale = Math.max(scaleHeightM, 10.0);
  const startT = clamp01(d0 / Math.max(dist, 0.001));
  const h0 = Math.max(camPos[1] * (1 - startT) + worldPos[1] * startT, -24.0);
  const h1 = Math.max(worldPos[1], -24.0);
  const dh = h1 - h0;

  const tauMain = Math.max(beta0 * dEff * Math.exp(-h0 / hScale) * seedAerialAvgExp(dh / hScale), 0.0);

  // Height-exponential valley mist sub-layer (also monotonically non-decreasing along ray!)
  const hVal = Math.max(hScale * valleyScaleRatio, 18.0);
  const valRamp = smoothstep(d0 + 180.0, d0 + 880.0, dist);
  const tauValley = Math.max(
    beta0 * valleyBetaScale * valRamp * dEff * Math.exp(-Math.max(h0, 0.0) / hVal) * seedAerialAvgExp(dh / hVal),
    0.0
  );
  const valleyMist = clamp01(1.0 - Math.exp(-tauValley * 1.35));
  const transmittance = clamp01(Math.exp(-(tauMain + tauValley)));
  return { dist, dEff, tauMain, tauValley, valleyMist, transmittance };
}

export function evaluateLinearAerialRadiance({
  surfaceLinearRgb,
  camPos,
  worldPos,
  lightingFrame,
}) {
  const a = lightingFrame.aerial;
  const tInfo = evaluateLinearAerialTransmittance({
    camPos,
    worldPos,
    beta0: a.beta0,
    scaleHeightM: a.scaleHeightM,
    nearStartM: a.nearStartM,
    valleyScaleRatio: a.valleyScaleRatio,
    valleyBetaScale: a.valleyBetaScale,
  });
  if (tInfo.transmittance >= 0.999999) {
    return {
      radianceLinear: [...surfaceLinearRgb],
      airRadianceLinear: [...(a.airColorLinear || srgbToLinearRgb(a.airColorSrgb))],
      ...tInfo,
    };
  }
  const viewDir = normalizeVec3(subVec3(worldPos, camPos));
  const sunN = normalizeVec3(lightingFrame.sun.dir);
  const cosTheta = dotVec3(viewDir, sunN);
  const fwdCos = Math.max(cosTheta, 0.0);
  const backCos = Math.max(-cosTheta, 0.0);

  const mieLobe = Math.pow(fwdCos, 5.0) * 0.36 + Math.pow(fwdCos, 1.8) * 0.12;
  const mie = clamp01(mieLobe * a.daylight * 0.95);
  const highAltT = smoothstep(180.0, 680.0, worldPos[1]);

  const airLin = a.airColorLinear || srgbToLinearRgb(a.airColorSrgb);
  const sunInscLin = a.sunInscatterLinear || srgbToLinearRgb(a.sunInscatterSrgb);
  const rayleighCool = [airLin[0] * 0.86, airLin[1] * 0.96, airLin[2] * 1.12];
  const coolMix = clamp01(backCos * 0.30 + highAltT * 0.22) * 0.55;
  const baseAir = [
    airLin[0] * (1 - coolMix) + rayleighCool[0] * coolMix,
    airLin[1] * (1 - coolMix) + rayleighCool[1] * coolMix,
    airLin[2] * (1 - coolMix) + rayleighCool[2] * coolMix,
  ];
  const vm = tInfo.valleyMist * 0.45;
  const valleyAir = [
    baseAir[0] * (1 + 0.06 * vm) + 0.012 * vm,
    baseAir[1] * (1 + 0.06 * vm) + 0.015 * vm,
    baseAir[2] * (1 + 0.06 * vm) + 0.018 * vm,
  ];
  const airRadianceLinear = [
    valleyAir[0] * (1 - mie) + sunInscLin[0] * mie,
    valleyAir[1] * (1 - mie) + sunInscLin[1] * mie,
    valleyAir[2] * (1 - mie) + sunInscLin[2] * mie,
  ];
  const T = tInfo.transmittance;
  return {
    radianceLinear: [
      airRadianceLinear[0] * (1 - T) + surfaceLinearRgb[0] * T,
      airRadianceLinear[1] * (1 - T) + surfaceLinearRgb[1] * T,
      airRadianceLinear[2] * (1 - T) + surfaceLinearRgb[2] * T,
    ],
    airRadianceLinear,
    ...tInfo,
  };
}

// ============================================================================
// 4. 3-Cascade Directional Shadow Frustum Solver (Near 45m / Mid 180m / Far 750m)
// ============================================================================

/**
 * Computes tight, texel-snapped light-space orthographic bounds for all 3 CSM cascades.
 * Works identically in Node.js (tests) and in Chromium WebGL2 (`V06CascadedShadowRig`).
 */
export function computeCascadeFrustums(cameraSpec, sunDir, shadowCfg = GOLDEN_HOUR_LIGHTING_PRESET.shadows) {
  const pos = cameraSpec.pos || cameraSpec.camPos || [0, 20, 0];
  const target = cameraSpec.target || cameraSpec.camTarget || [0, 20, -100];
  const fovDeg = Number(cameraSpec.fovDeg ?? 68);
  const aspect = Number(cameraSpec.aspect ?? (16 / 9));
  const camNear = Math.max(0.05, Number(cameraSpec.near ?? 0.18));
  const camFar = Math.max(camNear + 1, Number(cameraSpec.far ?? 4800));

  const splits = shadowCfg.splitsM || CSM_CASCADE_SPLITS_M;
  const mapSize = Number(shadowCfg.mapSize ?? 2048);
  const pullBacks = shadowCfg.casterPullBackM || [360, 560, 960];

  const fwd = normalizeVec3(subVec3(target, pos));
  const worldUp = Math.abs(fwd[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0];
  const right = normalizeVec3(crossVec3(fwd, worldUp));
  const up = normalizeVec3(crossVec3(right, fwd));

  // Light basis: +Z_L points TOWARD the sun (from target to light position)
  const sunN = normalizeVec3(sunDir);
  const lightUpHint = Math.abs(sunN[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0];
  const lightRight = normalizeVec3(crossVec3(lightUpHint, sunN));
  const lightUp = normalizeVec3(crossVec3(sunN, lightRight));

  const tanHalfV = Math.tan(((fovDeg * Math.PI) / 180) * 0.5);
  const tanHalfH = tanHalfV * aspect;

  const cascades = [];
  for (let i = 0; i < splits.length; i += 1) {
    const zNear = i === 0 ? camNear : Math.max(camNear, splits[i - 1] * 0.90);
    const zFar = Math.min(camFar, splits[i]);

    const corners = [];
    for (const z of [zNear, zFar]) {
      const hh = z * tanHalfV;
      const hw = z * tanHalfH;
      const center = addScaledVec3(pos, fwd, z);
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          corners.push([
            center[0] + right[0] * (sx * hw) + up[0] * (sy * hh),
            center[1] + right[1] * (sx * hw) + up[1] * (sy * hh),
            center[2] + right[2] * (sx * hw) + up[2] * (sy * hh),
          ]);
        }
      }
    }

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;
    for (const c of corners) {
      const lx = dotVec3(c, lightRight);
      const ly = dotVec3(c, lightUp);
      const lz = dotVec3(c, sunN);
      if (lx < minX) minX = lx;
      if (lx > maxX) maxX = lx;
      if (ly < minY) minY = ly;
      if (ly > maxY) maxY = ly;
      if (lz < minZ) minZ = lz;
      if (lz > maxZ) maxZ = lz;
    }

    const spanX = Math.max(maxX - minX, 8.0);
    const spanY = Math.max(maxY - minY, 8.0);
    // Square shadow frustum slightly padded (6%) for rotation stability & texel snapping
    const halfExtent = Math.max(spanX, spanY) * 0.53;
    const worldUnitsPerTexel = (halfExtent * 2.0) / mapSize;

    const snappedCx = Math.floor(((minX + maxX) * 0.5) / worldUnitsPerTexel) * worldUnitsPerTexel;
    const snappedCy = Math.floor(((minY + maxY) * 0.5) / worldUnitsPerTexel) * worldUnitsPerTexel;
    const centerLz = (minZ + maxZ) * 0.5;

    const targetWorld = [
      lightRight[0] * snappedCx + lightUp[0] * snappedCy + sunN[0] * centerLz,
      lightRight[1] * snappedCx + lightUp[1] * snappedCy + sunN[1] * centerLz,
      lightRight[2] * snappedCx + lightUp[2] * snappedCy + sunN[2] * centerLz,
    ];

    const backPull = Number(pullBacks[i] ?? 480);
    const halfDepth = Math.max((maxZ - minZ) * 0.5, halfExtent);
    const lightDist = halfDepth + backPull;
    const lightWorldPos = addScaledVec3(targetWorld, sunN, lightDist);
    const shadowNear = 1.0;
    const shadowFar = lightDist + halfDepth + 240.0;

    cascades.push({
      index: i,
      zNear,
      zFar,
      halfExtent,
      texelSizeM: worldUnitsPerTexel,
      lightPos: lightWorldPos,
      targetPos: targetWorld,
      ortho: {
        left: -halfExtent,
        right: halfExtent,
        top: halfExtent,
        bottom: -halfExtent,
        near: shadowNear,
        far: shadowFar,
      },
      bias: shadowCfg.biases?.[i] ?? -0.0003,
      normalBias: shadowCfg.normalBiases?.[i] ?? 0.08,
      radius: shadowCfg.radii?.[i] ?? 1.8,
      mapSize,
    });
  }

  return cascades;
}

// ============================================================================
// 5. Semantic Class Classifier for Scene Geometry
// ============================================================================

export function classifyMeshSemanticId(meta = {}) {
  const cat = String(meta.category || '').toLowerCase();
  const tag = String(meta.tag || '').toLowerCase();
  const name = String(meta.name || '').toLowerCase();
  const shaderKind = String(meta.shaderKind || '').toLowerCase();
  const assetId = String(meta.asset_id || '').toLowerCase();
  const layer = Number.isFinite(meta.layer) ? Number(meta.layer) : null;

  if (cat === 'sky' || tag === 'sky') return SEMANTIC_CLASS_BY_KEY.sky.id;
  if (shaderKind === 'waterfall' || tag === 'waterfall') {
    return SEMANTIC_CLASS_BY_KEY.waterfall.id;
  }
  if (shaderKind === 'water' || cat === 'water' || tag === 'water') {
    return SEMANTIC_CLASS_BY_KEY.water.id;
  }
  if (cat === 'terrain' || shaderKind === 'terrain_v5') {
    return SEMANTIC_CLASS_BY_KEY.terrain.id;
  }
  if (cat === 'horizon' || shaderKind === 'horizon_v5') {
    return SEMANTIC_CLASS_BY_KEY.horizon.id;
  }
  if (cat === 'landmark') {
    return SEMANTIC_CLASS_BY_KEY.landmark.id;
  }
  if (cat === 'building' || cat === 'pilot_building' || cat === 'pilot_building_v5') {
    return SEMANTIC_CLASS_BY_KEY.building.id;
  }
  if (cat === 'npc' || cat === 'creature') {
    return SEMANTIC_CLASS_BY_KEY.npc_creature.id;
  }
  if (shaderKind === 'foliage_card' || tag === 'foliage_card') {
    return SEMANTIC_CLASS_BY_KEY.foliage_grass.id;
  }
  if (cat === 'foliage' || cat === 'flora') {
    if (layer === 4 || assetId.includes('boulder') || assetId.includes('rock') || assetId.includes('basalt')) {
      return SEMANTIC_CLASS_BY_KEY.boulder.id;
    }
    if (layer === 2 || assetId.includes('shrub') || assetId.includes('bush') || assetId.includes('hydrangea') || assetId.includes('fern')) {
      return SEMANTIC_CLASS_BY_KEY.foliage_shrub.id;
    }
    return SEMANTIC_CLASS_BY_KEY.foliage_tree.id;
  }
  if (shaderKind === 'cobble' || cat === 'masonry' || cat === 'capital_outer') {
    const isStreet = meta.matId === 2 || name.includes('street') || name.includes('stair') || name.includes('plaza') || name.includes('deck') || name.includes('road');
    return isStreet ? SEMANTIC_CLASS_BY_KEY.masonry_street.id : SEMANTIC_CLASS_BY_KEY.masonry_wall.id;
  }
  if (name.includes('waterfall')) return SEMANTIC_CLASS_BY_KEY.waterfall.id;
  if (name.includes('watersurface') || name.includes('harborchannelwater') || name.includes('outerseahorizonwater')) {
    return SEMANTIC_CLASS_BY_KEY.water.id;
  }
  return SEMANTIC_CLASS_BY_KEY.prop.id;
}

// ============================================================================
// 6. Shared GLSL Shaders (Pre-Tonemap Linear Aerial, 3-Cascade CSM, Depth AO, Water)
// ============================================================================

export const V06_AERIAL_GLSL_HELPERS = /* glsl */`
  uniform float uAerialEnabled;
  uniform float uAerialBeta0;
  uniform float uAerialScaleHeight;
  uniform float uAerialNearStart;
  uniform float uAerialValleyScaleRatio;
  uniform float uAerialValleyBetaScale;
  uniform vec3 uAerialSunDir;
  uniform vec3 uAerialAirColor;
  uniform vec3 uAerialSunInscatter;
  uniform float uDaylight;

  float seedAerialAvgExp(float u) {
    if (abs(u) > 0.001) return (1.0 - exp(-u)) / u;
    float u2 = u * u;
    return 1.0 - 0.5 * u + u2 * 0.16666667 - (u2 * u) * 0.04166667;
  }

  vec3 srgbToLin(vec3 c) {
    vec3 cl = max(c, vec3(0.0));
    vec3 lo = cl / 12.92;
    vec3 hi = pow((cl + 0.055) / 1.055, vec3(2.4));
    return mix(lo, hi, step(vec3(0.04045), cl));
  }

  float seedEvalAerialTransmittance(vec3 wPos, out float valleyMist) {
    valleyMist = 0.0;
    if (uAerialEnabled < 0.5) return 1.0;
    vec3 delta = wPos - cameraPosition;
    float dist = length(delta);
    float d0 = max(uAerialNearStart, 0.0);
    float dEff = max(dist - d0, 0.0);
    if (dEff <= 0.01 || uAerialBeta0 <= 1e-7) return 1.0;

    float hScale = max(uAerialScaleHeight, 10.0);
    float startT = clamp(d0 / max(dist, 0.001), 0.0, 1.0);
    float h0 = max(mix(cameraPosition.y, wPos.y, startT), -24.0);
    float h1 = max(wPos.y, -24.0);
    float dh = h1 - h0;

    float tauMain = max(uAerialBeta0 * dEff * exp(-h0 / hScale) * seedAerialAvgExp(dh / hScale), 0.0);

    float hVal = max(hScale * uAerialValleyScaleRatio, 18.0);
    float valRamp = smoothstep(d0 + 180.0, d0 + 880.0, dist);
    float tauVal = max(
      uAerialBeta0 * uAerialValleyBetaScale * valRamp * dEff * exp(-max(h0, 0.0) / hVal) * seedAerialAvgExp(dh / hVal),
      0.0
    );
    valleyMist = clamp(1.0 - exp(-tauVal * 1.35), 0.0, 1.0);
    return clamp(exp(-(tauMain + tauVal)), 0.0, 1.0);
  }

  vec3 seedEvalPhysicalSkyRadiance(vec3 dir, vec3 sunN) {
    vec3 d = normalize(dir);
    float sunDot = max(dot(d, sunN), 0.0);
    vec3 horBase = mix(uAerialAirColor, uAerialSunInscatter, clamp(pow(sunDot, 2.4) * 0.62 + 0.14, 0.0, 0.80));
    if (d.y < 0.0) {
      vec3 seaDeep = vec3(0.025, 0.085, 0.155);
      return mix(horBase * 0.90, seaDeep, pow(clamp(-d.y * 5.0, 0.0, 1.0), 0.65));
    }
    float up = clamp(d.y, 0.0, 1.0);
    vec3 lowSky = mix(horBase, vec3(0.20, 0.39, 0.64), smoothstep(0.0, 0.18, up));
    vec3 midSky = vec3(0.085, 0.23, 0.49);
    vec3 zenSky = vec3(0.032, 0.105, 0.30);
    vec3 sky = mix(lowSky, midSky, smoothstep(0.14, 0.48, up));
    sky = mix(sky, zenSky, smoothstep(0.42, 0.92, up));
    float mie = pow(sunDot, 5.0) * 0.36 + pow(sunDot, 28.0) * 0.56;
    sky += uAerialSunInscatter * mie;
    return sky;
  }

  // TRUE Linear HDR Pre-Tonemap Aerial Perspective: L_out = T * L_lit + (1 - T) * L_air
  vec3 seedApplyUnifiedAerial(vec3 litRadianceLin, vec3 wPos, vec3 wNorm) {
    float valleyMist = 0.0;
    float T = seedEvalAerialTransmittance(wPos, valleyMist);
    if (T >= 0.99999) return litRadianceLin;

    vec3 delta = wPos - cameraPosition;
    float dist = max(length(delta), 0.0001);
    vec3 viewDir = delta / dist;
    vec3 sunN = normalize(uAerialSunDir);
    float cosTheta = dot(viewDir, sunN);
    float fwdCos = max(cosTheta, 0.0);
    float backCos = max(-cosTheta, 0.0);

    float mieLobe = pow(fwdCos, 5.0) * 0.36 + pow(fwdCos, 1.8) * 0.12;
    float mie = clamp(mieLobe * uDaylight * 0.95, 0.0, 0.72);
    float highAltT = smoothstep(180.0, 680.0, wPos.y);
    vec3 rayleighCool = uAerialAirColor * vec3(0.86, 0.96, 1.12);
    vec3 baseAir = mix(uAerialAirColor, rayleighCool, clamp((backCos * 0.30 + highAltT * 0.22) * 0.55, 0.0, 0.55));
    vec3 valleyAir = mix(baseAir, baseAir * 1.06 + vec3(0.012, 0.015, 0.018), valleyMist * 0.45);
    vec3 airCol = mix(valleyAir, uAerialSunInscatter, mie);
    return mix(airCol, litRadianceLin, T);
  }
`;

export const V06_CSM_LIGHTS_FRAGMENT_BEGIN = /* glsl */`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
  geometryClearcoatNormal = clearcoatNormal;
#endif

IncidentLight directLight;
float v06ShadowVis = 1.0;
float v06SunNdl = 0.0;

#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
  PointLight pointLight;
  #if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
  PointLightShadow pointLightShadow;
  #endif
  #pragma unroll_loop_start
  for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
    pointLight = pointLights[ i ];
    getPointLightInfo( pointLight, geometryPosition, directLight );
    #if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
    pointLightShadow = pointLightShadows[ i ];
    directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
    #endif
    RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  }
  #pragma unroll_loop_end
#endif

#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  // 3-Cascade Directional Shadow Rig (Near 45m / Mid 180m / Far 750m): evaluate sun ONCE!
  DirectionalLight directionalLight = directionalLights[ 0 ];
  getDirectionalLightInfo( directionalLight, directLight );
  v06SunNdl = max( dot( geometryNormal, directLight.direction ), 0.0 );

  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS >= 3
    if ( directLight.visible && receiveShadow ) {
      float v06Depth = max( vViewPosition.z, 0.0 );
      vec3 csmSplits = uV06CsmSplits;
      vec3 csmBlends = uV06CsmBlends;

      vec3 sc0 = vDirectionalShadowCoord[ 0 ].xyz / vDirectionalShadowCoord[ 0 ].w;
      bool in0 = ( v06Depth <= csmSplits.x )
        && all( greaterThanEqual( sc0.xy, vec2( 0.005 ) ) )
        && all( lessThanEqual( sc0.xy, vec2( 0.995 ) ) )
        && sc0.z >= 0.0 && sc0.z <= 1.0;

      vec3 sc1 = vDirectionalShadowCoord[ 1 ].xyz / vDirectionalShadowCoord[ 1 ].w;
      bool in1 = ( v06Depth <= csmSplits.y )
        && all( greaterThanEqual( sc1.xy, vec2( 0.005 ) ) )
        && all( lessThanEqual( sc1.xy, vec2( 0.995 ) ) )
        && sc1.z >= 0.0 && sc1.z <= 1.0;

      if ( in0 ) {
        float sh0 = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
        float t01 = smoothstep( csmSplits.x - csmBlends.x, csmSplits.x, v06Depth );
        if ( t01 > 0.001 ) {
          float sh1 = getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] );
          v06ShadowVis = mix( sh0, sh1, t01 );
        } else {
          v06ShadowVis = sh0;
        }
      } else if ( in1 ) {
        float sh1 = getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowIntensity, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] );
        float t12 = smoothstep( csmSplits.y - csmBlends.y, csmSplits.y, v06Depth );
        if ( t12 > 0.001 ) {
          float sh2 = getShadow( directionalShadowMap[ 2 ], directionalLightShadows[ 2 ].shadowMapSize, directionalLightShadows[ 2 ].shadowIntensity, directionalLightShadows[ 2 ].shadowBias, directionalLightShadows[ 2 ].shadowRadius, vDirectionalShadowCoord[ 2 ] );
          v06ShadowVis = mix( sh1, sh2, t12 );
        } else {
          v06ShadowVis = sh1;
        }
      } else if ( v06Depth <= csmSplits.z ) {
        float sh2 = getShadow( directionalShadowMap[ 2 ], directionalLightShadows[ 2 ].shadowMapSize, directionalLightShadows[ 2 ].shadowIntensity, directionalLightShadows[ 2 ].shadowBias, directionalLightShadows[ 2 ].shadowRadius, vDirectionalShadowCoord[ 2 ] );
        float tFade = smoothstep( csmSplits.z - csmBlends.z, csmSplits.z, v06Depth );
        v06ShadowVis = mix( sh2, 1.0, tFade );
      } else {
        v06ShadowVis = 1.0;
      }
      directLight.color *= v06ShadowVis;
    }
  #elif defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    if ( directLight.visible && receiveShadow ) {
      v06ShadowVis = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
      directLight.color *= v06ShadowVis;
    }
  #endif

  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif

#if defined( RE_IndirectDiffuse )
  vec3 iblIrradiance = vec3( 0.0 );
  vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
  #if defined( USE_LIGHT_PROBES )
    irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
  #endif
  #if ( NUM_HEMI_LIGHTS > 0 )
    #pragma unroll_loop_start
    for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
      irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
    }
    #pragma unroll_loop_end
  #endif
#endif

#if defined( RE_IndirectSpecular )
  vec3 radiance = vec3( 0.0 );
  vec3 clearcoatRadiance = vec3( 0.0 );
#endif
`;

export const V06_PRETONEMAP_AERIAL_AND_DIAG_CHUNK = /* glsl */`
  // WP-060-B: Pre-Tonemap Linear HDR Aerial Perspective + Diagnostic AOV Routing
  if ( uV06DiagMode < 0.5 ) {
    gl_FragColor.rgb = seedApplyUnifiedAerial( gl_FragColor.rgb, vSeedWorldPos, vSeedWorldNormal );
  } else if ( uV06DiagMode < 1.5 ) {
    // Diagnostic 1: Albedo (linear -> sRGB directly, unlit, no haze/shadows)
    vec3 aLin = clamp( diffuseColor.rgb, vec3( 0.0 ), vec3( 1.0 ) );
    vec3 aSrgb = mix( aLin * 12.92, 1.055 * pow( max( aLin, vec3( 1e-6 ) ), vec3( 1.0 / 2.4 ) ) - 0.055, step( vec3( 0.0031308 ), aLin ) );
    gl_FragColor = vec4( clamp( aSrgb, vec3( 0.0 ), vec3( 1.0 ) ), 1.0 );
  } else if ( uV06DiagMode < 2.5 ) {
    // Diagnostic 2: World-space perturbed shading normals [0, 1]
    vec3 wShadN = normalize( vec3(
      dot( viewMatrix[ 0 ].xyz, normal ),
      dot( viewMatrix[ 1 ].xyz, normal ),
      dot( viewMatrix[ 2 ].xyz, normal )
    ) );
    gl_FragColor = vec4( wShadN * 0.5 + 0.5, 1.0 );
  } else if ( uV06DiagMode > 4.5 ) {
    // Diagnostic 5: Raw Shadow/AO channels (R=CSM shadowVis, G=sunNdl, B=bakedAo, A=1.0 geometry mask)
    gl_FragColor = vec4( clamp( v06ShadowVis, 0.0, 1.0 ), clamp( v06SunNdl, 0.0, 1.0 ), clamp( v06BakedAo, 0.0, 1.0 ), 1.0 );
  }
  #include <tonemapping_fragment>
`;

// ============================================================================
// 7. Three.js Runtime Builders (Consumed by Headless Chromium WebGL2 Harness)
// ============================================================================

export function createV06SharedUniforms(THREE, frame) {
  const airLin = frame.aerial.airColorLinear || srgbToLinearRgb(frame.aerial.airColorSrgb);
  const inscLin = frame.aerial.sunInscatterLinear || srgbToLinearRgb(frame.aerial.sunInscatterSrgb);
  const skyHorLin = frame.environment.skyHorizonLinear || srgbToLinearRgb(frame.environment.skyHorizonSrgb);
  const skyMidLin = frame.environment.skyMidLinear || srgbToLinearRgb(frame.environment.skyMidSrgb);
  const skyZenLin = frame.environment.skyZenithLinear || srgbToLinearRgb(frame.environment.skyZenithSrgb);
  const gndLin = frame.environment.groundBounceLinear || srgbToLinearRgb(frame.environment.groundBounceSrgb);
  return {
    uAerialEnabled: { value: frame.aerial.enabled ? 1.0 : 0.0 },
    uAerialBeta0: { value: frame.aerial.beta0 },
    uAerialScaleHeight: { value: frame.aerial.scaleHeightM },
    uAerialNearStart: { value: frame.aerial.nearStartM },
    uAerialValleyScaleRatio: { value: frame.aerial.valleyScaleRatio },
    uAerialValleyBetaScale: { value: frame.aerial.valleyBetaScale },
    uAerialSunDir: { value: new THREE.Vector3(...frame.sun.dir).normalize() },
    uAerialAirColor: { value: new THREE.Color(airLin[0], airLin[1], airLin[2]) },
    uAerialSunInscatter: { value: new THREE.Color(inscLin[0], inscLin[1], inscLin[2]) },
    uSkyHorizonColor: { value: new THREE.Color(skyHorLin[0], skyHorLin[1], skyHorLin[2]) },
    uSkyMidColor: { value: new THREE.Color(skyMidLin[0], skyMidLin[1], skyMidLin[2]) },
    uSkyZenithColor: { value: new THREE.Color(skyZenLin[0], skyZenLin[1], skyZenLin[2]) },
    uGroundBounceColor: { value: new THREE.Color(gndLin[0], gndLin[1], gndLin[2]) },
    uDaylight: { value: frame.aerial.daylight },
    uTime: { value: 2.6 },
    uV06CsmSplits: { value: new THREE.Vector3(...frame.shadows.splitsM) },
    uV06CsmBlends: { value: new THREE.Vector3(...frame.shadows.blendMarginsM) },
    uV06DiagMode: { value: 0.0 },
    uV06ClipBelowY: { value: -1e6 },
  };
}

export function syncSharedUniformsFromFrame(sharedUniforms, frame) {
  const airLin = frame.aerial.airColorLinear || srgbToLinearRgb(frame.aerial.airColorSrgb);
  const inscLin = frame.aerial.sunInscatterLinear || srgbToLinearRgb(frame.aerial.sunInscatterSrgb);
  const skyHorLin = frame.environment.skyHorizonLinear || srgbToLinearRgb(frame.environment.skyHorizonSrgb);
  const skyMidLin = frame.environment.skyMidLinear || srgbToLinearRgb(frame.environment.skyMidSrgb);
  const skyZenLin = frame.environment.skyZenithLinear || srgbToLinearRgb(frame.environment.skyZenithSrgb);
  const gndLin = frame.environment.groundBounceLinear || srgbToLinearRgb(frame.environment.groundBounceSrgb);
  sharedUniforms.uAerialEnabled.value = frame.aerial.enabled ? 1.0 : 0.0;
  sharedUniforms.uAerialBeta0.value = frame.aerial.beta0;
  sharedUniforms.uAerialScaleHeight.value = frame.aerial.scaleHeightM;
  sharedUniforms.uAerialNearStart.value = frame.aerial.nearStartM;
  sharedUniforms.uAerialValleyScaleRatio.value = frame.aerial.valleyScaleRatio;
  sharedUniforms.uAerialValleyBetaScale.value = frame.aerial.valleyBetaScale;
  sharedUniforms.uAerialSunDir.value.set(frame.sun.dir[0], frame.sun.dir[1], frame.sun.dir[2]).normalize();
  sharedUniforms.uAerialAirColor.value.setRGB(airLin[0], airLin[1], airLin[2]);
  sharedUniforms.uAerialSunInscatter.value.setRGB(inscLin[0], inscLin[1], inscLin[2]);
  if (sharedUniforms.uSkyHorizonColor) sharedUniforms.uSkyHorizonColor.value.setRGB(skyHorLin[0], skyHorLin[1], skyHorLin[2]);
  if (sharedUniforms.uSkyMidColor) sharedUniforms.uSkyMidColor.value.setRGB(skyMidLin[0], skyMidLin[1], skyMidLin[2]);
  if (sharedUniforms.uSkyZenithColor) sharedUniforms.uSkyZenithColor.value.setRGB(skyZenLin[0], skyZenLin[1], skyZenLin[2]);
  if (sharedUniforms.uGroundBounceColor) sharedUniforms.uGroundBounceColor.value.setRGB(gndLin[0], gndLin[1], gndLin[2]);
  sharedUniforms.uDaylight.value = frame.aerial.daylight;
  sharedUniforms.uV06CsmSplits.value.set(frame.shadows.splitsM[0], frame.shadows.splitsM[1], frame.shadows.splitsM[2]);
  sharedUniforms.uV06CsmBlends.value.set(frame.shadows.blendMarginsM[0], frame.shadows.blendMarginsM[1], frame.shadows.blendMarginsM[2]);
}

/**
 * Patches ANY MeshStandardMaterial / MeshPhysicalMaterial (including custom terrain,
 * horizon, cobble, voxel_atlas, and plain standard materials) with:
 *   - 3-Cascade CSM directional shadow evaluation
 *   - Planar reflection clip-below-Y discard
 *   - Pre-tonemap Linear HDR Aerial Perspective (NEVER in post-tonemap fog_fragment!)
 *   - Unified 6-mode Diagnostic AOV routing
 */
export function patchMaterialWithV06Pipeline(material, sharedUniforms, options = {}) {
  if (!material || material.userData?.__v06PipelinePatched) return material;
  material.fog = false;
  if (!material.userData) material.userData = {};
  material.userData.__v06PipelinePatched = true;
  if (Number.isFinite(options.envMapIntensity)) {
    material.envMapIntensity = options.envMapIntensity;
  }

  const prevCompile = material.onBeforeCompile;
  const prevCacheKey = typeof material.customProgramCacheKey === 'function'
    ? material.customProgramCacheKey.bind(material)
    : () => 'std';
  const cacheSuffix = options.cacheSuffix || 'v06-csm-hdr';
  material.customProgramCacheKey = () => `${prevCacheKey()}|${cacheSuffix}`;

  material.onBeforeCompile = (shader, ren) => {
    if (typeof prevCompile === 'function') prevCompile(shader, ren);
    Object.assign(shader.uniforms, sharedUniforms);

    if (!shader.vertexShader.includes('vSeedWorldPos')) {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          varying vec3 vSeedWorldPos;
          varying vec3 vSeedWorldNormal;
        `)
        .replace('#include <project_vertex>', `
          #include <project_vertex>
          vec4 v06Swp = vec4(transformed, 1.0);
          vec3 v06Swn = objectNormal;
          #ifdef USE_INSTANCING
            v06Swp = instanceMatrix * v06Swp;
            v06Swn = mat3(instanceMatrix) * v06Swn;
          #endif
          vSeedWorldPos = (modelMatrix * v06Swp).xyz;
          vSeedWorldNormal = normalize(mat3(modelMatrix) * v06Swn);
        `);
    }

    if (!shader.fragmentShader.includes('uV06CsmSplits')) {
      const needsAerialHelpers = !shader.fragmentShader.includes('seedApplyUnifiedAerial');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
        ${needsAerialHelpers ? V06_AERIAL_GLSL_HELPERS : ''}
        ${shader.fragmentShader.includes('varying vec3 vSeedWorldPos') ? '' : 'varying vec3 vSeedWorldPos; varying vec3 vSeedWorldNormal;'}
        uniform vec3 uV06CsmSplits;
        uniform vec3 uV06CsmBlends;
        uniform float uV06DiagMode;
        uniform float uV06ClipBelowY;
      `);
    }

    if (!shader.fragmentShader.includes('uV06ClipBelowY ) discard')) {
      shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>', `
        if ( vSeedWorldPos.y < uV06ClipBelowY ) discard;
        #include <clipping_planes_fragment>
      `);
    }

    if (!shader.fragmentShader.includes('float v06BakedAo')) {
      shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
        float v06BakedAo = 1.0;
        #include <color_fragment>
      `);
    }

    if (shader.fragmentShader.includes('#include <lights_fragment_begin>')) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <lights_fragment_begin>',
        V06_CSM_LIGHTS_FRAGMENT_BEGIN
      );
    }

    // Inject TRUE Pre-Tonemap Linear HDR Aerial + Diagnostic Routing right BEFORE tonemapping_fragment!
    if (shader.fragmentShader.includes('#include <tonemapping_fragment>')
        && !shader.fragmentShader.includes('WP-060-B: Pre-Tonemap Linear HDR')) {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <tonemapping_fragment>',
        V06_PRETONEMAP_AERIAL_AND_DIAG_CHUNK
      );
    }
  };
  material.needsUpdate = true;
  return material;
}

/**
 * Generates a PMREM environment cubemap whose sky sun lobe is 100% IDENTICAL (<= 0.01 deg)
 * to `lightingFrame.sun.dir` and shares the exact linear sky palette of the live SkyDome.
 */
export function buildGoldenHourEnvMap(THREE, renderer, lightingFrame) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const sunDir = normalizeVec3(lightingFrame.sun.dir);
  const airLin = lightingFrame.aerial.airColorLinear || srgbToLinearRgb(lightingFrame.aerial.airColorSrgb);
  const inscLin = lightingFrame.aerial.sunInscatterLinear || srgbToLinearRgb(lightingFrame.aerial.sunInscatterSrgb);
  const skyHorLin = lightingFrame.environment.skyHorizonLinear || srgbToLinearRgb(lightingFrame.environment.skyHorizonSrgb);
  const skyMidLin = lightingFrame.environment.skyMidLinear || srgbToLinearRgb(lightingFrame.environment.skyMidSrgb);
  const skyZenLin = lightingFrame.environment.skyZenithLinear || srgbToLinearRgb(lightingFrame.environment.skyZenithSrgb);
  const gndLin = lightingFrame.environment.groundBounceLinear || srgbToLinearRgb(lightingFrame.environment.groundBounceSrgb);

  const envScene = new THREE.Scene();
  const skyGeo = new THREE.SphereGeometry(24, 48, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    toneMapped: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(...sunDir) },
      uAirColor: { value: new THREE.Color(airLin[0], airLin[1], airLin[2]) },
      uSunInscatter: { value: new THREE.Color(inscLin[0], inscLin[1], inscLin[2]) },
      uSkyHorizon: { value: new THREE.Color(skyHorLin[0], skyHorLin[1], skyHorLin[2]) },
      uSkyMid: { value: new THREE.Color(skyMidLin[0], skyMidLin[1], skyMidLin[2]) },
      uSkyZenith: { value: new THREE.Color(skyZenLin[0], skyZenLin[1], skyZenLin[2]) },
      uGroundBounce: { value: new THREE.Color(gndLin[0], gndLin[1], gndLin[2]) },
    },
    vertexShader: `
      varying vec3 vD;
      void main() {
        vD = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform vec3 uAirColor;
      uniform vec3 uSunInscatter;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSkyMid;
      uniform vec3 uSkyZenith;
      uniform vec3 uGroundBounce;
      varying vec3 vD;
      void main() {
        vec3 d = normalize(vD);
        vec3 s = normalize(uSunDir);
        float sd = max(dot(d, s), 0.0);
        float up = clamp(d.y, 0.0, 1.0);
        vec3 horTint = mix(uAirColor, uSkyHorizon, 0.50);
        vec3 horBase = mix(horTint, uSunInscatter, clamp(pow(sd, 2.4) * 0.56 + 0.12, 0.0, 0.78));
        vec3 lowSky = mix(horBase, uSkyMid, smoothstep(0.0, 0.24, up));
        vec3 sky = mix(lowSky, uSkyZenith, smoothstep(0.28, 0.90, up));
        vec3 gnd = mix(uGroundBounce * 1.15, uGroundBounce * 0.45, clamp(-d.y * 2.5, 0.0, 1.0));
        vec3 col = d.y >= 0.0 ? sky : gnd;
        col += uSunInscatter * (pow(sd, 6.0) * 0.38 + pow(sd, 64.0) * 1.25);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  envScene.add(new THREE.Mesh(skyGeo, skyMat));
  const rt = pmrem.fromScene(envScene, 0.04);
  skyGeo.dispose();
  skyMat.dispose();
  pmrem.dispose();

  return {
    texture: rt.texture,
    renderTarget: rt,
    envMapSunDir: sunDir,
  };
}

/**
 * Physical Golden-Hour Sky Dome outputting Linear HDR radiance (matching aerial L_air
 * and buildGoldenHourEnvMap 1:1) plus clean diagnostic channel outputs.
 */
export function createV06SkyDome(THREE, sharedUniforms) {
  const geo = new THREE.SphereGeometry(420, 56, 32);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    toneMapped: false,
    uniforms: {
      uAerialSunDir: sharedUniforms.uAerialSunDir,
      uAerialAirColor: sharedUniforms.uAerialAirColor,
      uAerialSunInscatter: sharedUniforms.uAerialSunInscatter,
      uSkyHorizonColor: sharedUniforms.uSkyHorizonColor,
      uSkyMidColor: sharedUniforms.uSkyMidColor,
      uSkyZenithColor: sharedUniforms.uSkyZenithColor,
      uV06DiagMode: sharedUniforms.uV06DiagMode,
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uAerialSunDir;
      uniform vec3 uAerialAirColor;
      uniform vec3 uAerialSunInscatter;
      uniform vec3 uSkyHorizonColor;
      uniform vec3 uSkyMidColor;
      uniform vec3 uSkyZenithColor;
      uniform float uV06DiagMode;
      varying vec3 vDir;

      float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973)); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float vn(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
      float fbmC(vec2 p){ float v=0.0, a=0.52; mat2 r=mat2(0.8,-0.6,0.6,0.8); for(int i=0;i<4;i++){ v+=a*vn(p); p=r*p*2.07+vec2(7.3,11.1); a*=0.48; } return v; }

      void main() {
        if (uV06DiagMode >= 0.5 && uV06DiagMode < 1.5) {
          gl_FragColor = vec4(0.09, 0.11, 0.15, 1.0);
          return;
        }
        if (uV06DiagMode >= 1.5 && uV06DiagMode < 2.5) {
          gl_FragColor = vec4(0.5, 0.5, 1.0, 1.0);
          return;
        }
        if (uV06DiagMode > 4.5) {
          // Alpha = 0.0 marks sky pixels in shadow_ao diagnostic buffer!
          gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
          return;
        }

        vec3 d = normalize(vDir);
        vec3 s = normalize(uAerialSunDir);
        float sunDot = max(dot(d, s), 0.0);

        vec3 horTint = mix(uAerialAirColor, uSkyHorizonColor, 0.50);
        vec3 horBase = mix(horTint, uAerialSunInscatter, clamp(pow(sunDot, 2.4) * 0.56 + 0.12, 0.0, 0.78));
        if (d.y < 0.0) {
          vec3 seaDeep = vec3(0.025, 0.085, 0.155);
          vec3 col = mix(horBase * 0.90, seaDeep, pow(clamp(-d.y * 5.0, 0.0, 1.0), 0.65));
          gl_FragColor = vec4(col, 1.0);
          return;
        }

        float up = clamp(d.y, 0.0, 1.0);
        vec3 lowSky = mix(horBase, uSkyMidColor, smoothstep(0.0, 0.24, up));
        vec3 sky = mix(lowSky, uSkyZenithColor, smoothstep(0.28, 0.90, up));

        float mie = pow(sunDot, 5.0) * 0.36 + pow(sunDot, 28.0) * 0.56;
        float disc = smoothstep(0.9985, 0.9996, sunDot) * 2.6;
        sky += uAerialSunInscatter * mie + vec3(1.0, 0.92, 0.72) * disc;

        if (d.y > 0.03) {
          vec2 cuv = d.xz / (d.y + 0.22);
          float c1 = fbmC(cuv * 0.52 + vec2(2.1, -1.3));
          float c2 = fbmC(cuv * 1.24 + vec2(-2.7, 3.1));
          float dens = smoothstep(0.48, 0.78, c1 * 0.70 + c2 * 0.30);
          float fade = smoothstep(0.03, 0.16, d.y) * (1.0 - smoothstep(0.50, 0.88, d.y));
          float rim = pow(sunDot, 2.4);
          vec3 cLit = mix(vec3(0.76, 0.78, 0.84), vec3(1.12, 0.82, 0.52), 0.52 + 0.48 * rim);
          vec3 cShd = mix(vec3(0.20, 0.28, 0.42), vec3(0.46, 0.36, 0.32), rim * 0.50);
          sky = mix(sky, mix(cShd, cLit, smoothstep(0.28, 0.74, c2)), dens * fade * 0.72);
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  mesh.userData.semanticClassId = SEMANTIC_CLASS_BY_KEY.sky.id;
  mesh.userData.isSkyDome = true;
  return mesh;
}

/**
 * Creates the 3-Cascade Directional Shadow Rig (Near 45m / Mid 180m / Far 750m @ 2048^2)
 * + restrained cool sky HemisphereLight (ZERO shadow-killing fillLight!).
 */
export function createV06CascadedShadowRig(THREE, scene, lightingFrame) {
  const sunColor = new THREE.Color(lightingFrame.sun.colorHex);
  const lights = [];
  const cfg = lightingFrame.shadows;

  for (let i = 0; i < cfg.cascades; i += 1) {
    const light = new THREE.DirectionalLight(sunColor, lightingFrame.sun.intensity);
    light.castShadow = true;
    light.shadow.mapSize.set(cfg.mapSize, cfg.mapSize);
    light.shadow.bias = cfg.biases[i];
    light.shadow.normalBias = cfg.normalBiases[i];
    light.shadow.radius = cfg.radii[i];
    light.shadow.camera.near = 1.0;
    light.shadow.camera.far = 1600.0;
    scene.add(light);
    scene.add(light.target);
    lights.push(light);
  }

  const hemiLight = new THREE.HemisphereLight(
    new THREE.Color(lightingFrame.hemisphere.skyColorHex),
    new THREE.Color(lightingFrame.hemisphere.groundColorHex),
    lightingFrame.hemisphere.intensity
  );
  scene.add(hemiLight);

  let lastCascades = [];

  function update(camera, camTargetArr, frame) {
    const activeFrame = frame || lightingFrame;
    const sunColorUpdated = new THREE.Color(activeFrame.sun.colorHex);
    const cascades = computeCascadeFrustums(
      {
        pos: [camera.position.x, camera.position.y, camera.position.z],
        target: camTargetArr,
        fovDeg: camera.fov,
        aspect: camera.aspect,
        near: camera.near,
        far: camera.far,
      },
      activeFrame.sun.dir,
      activeFrame.shadows
    );
    lastCascades = cascades;

    for (let i = 0; i < lights.length; i += 1) {
      const l = lights[i];
      const c = cascades[i];
      l.castShadow = activeFrame.shadows.enabled !== false;
      l.color.copy(sunColorUpdated);
      l.intensity = activeFrame.sun.intensity;
      l.position.set(c.lightPos[0], c.lightPos[1], c.lightPos[2]);
      l.target.position.set(c.targetPos[0], c.targetPos[1], c.targetPos[2]);
      l.target.updateMatrixWorld(true);
      l.updateMatrixWorld(true);
      const sc = l.shadow.camera;
      sc.left = c.ortho.left;
      sc.right = c.ortho.right;
      sc.top = c.ortho.top;
      sc.bottom = c.ortho.bottom;
      sc.near = c.ortho.near;
      sc.far = c.ortho.far;
      sc.updateProjectionMatrix();
      l.shadow.bias = c.bias;
      l.shadow.normalBias = c.normalBias;
      l.shadow.radius = c.radius;
    }

    hemiLight.color.set(activeFrame.hemisphere.skyColorHex);
    hemiLight.groundColor.set(activeFrame.hemisphere.groundColorHex);
    hemiLight.intensity = activeFrame.hemisphere.intensity;

    return cascades;
  }

  return {
    lights,
    hemiLight,
    fillLight: null, // Explicitly removed!
    update,
    getLastCascades: () => lastCascades,
  };
}

/**
 * Upgraded v0.6 Water Material:
 *  - Manual hardware-precision depth test against opaque `tSceneDepth` (zero WebGL2 FBO feedback loop!)
 *  - Real Beer-Lambert depth-based coastal absorption from actual underwater terrain depth
 *  - Real depth-driven shoreline foam + wave crest foam
 *  - Real Schlick Fresnel (F0=0.02) blending projective Planar Coastal Reflection + Physical Sky Radiance
 *  - 3-Cascade CSM Shadow Receiving on the water surface (attenuating sun glint & water brightness in shadows)
 *  - TRUE Linear HDR Pre-Tonemap Aerial Perspective + 6-mode Diagnostic routing
 */
export function createV06WaterMaterial(THREE, sharedUniforms, waterUniforms, domainOverrides = null) {
  const ov = domainOverrides || {};
  const waveAmp = Number.isFinite(ov.waveAmplitude) ? Number(ov.waveAmplitude) : 0.055;
  const waveFreq = Number.isFinite(ov.waveFrequency) ? Number(ov.waveFrequency) : 0.28;
  const flowSpeed = Array.isArray(ov.flowSpeed) ? ov.flowSpeed : [0.22, -0.17];
  const aerationBoost = Number.isFinite(ov.aerationBoost) ? Number(ov.aerationBoost) : 0.0;
  const opacityBase = Number.isFinite(ov.opacityBase) ? Number(ov.opacityBase) : 0.86;
  const allowPlanarRefl = ov.planarReflectionEnabled !== undefined ? (ov.planarReflectionEnabled ? 1.0 : 0.0) : 1.0;

  const perDomainUniforms = {
    uWaterWaveAmp: { value: waveAmp },
    uWaterWaveFreq: { value: waveFreq },
    uWaterFlowVel: { value: new THREE.Vector2(flowSpeed[0], flowSpeed[1]) },
    uWaterAeration: { value: aerationBoost },
    uWaterOpacityBase: { value: opacityBase },
    uWaterAllowPlanarRefl: { value: allowPlanarRefl },
  };
  if (Array.isArray(ov.absorptionRgb) && ov.absorptionRgb.length >= 3) {
    perDomainUniforms.uWaterAbsorption = { value: new THREE.Vector3(ov.absorptionRgb[0], ov.absorptionRgb[1], ov.absorptionRgb[2]) };
  }
  if (Array.isArray(ov.shallowSrgb) && ov.shallowSrgb.length >= 3) {
    const sl = srgbToLinearRgb(ov.shallowSrgb);
    perDomainUniforms.uWaterShallowCol = { value: new THREE.Color(sl[0], sl[1], sl[2]) };
  }
  if (Array.isArray(ov.deepSrgb) && ov.deepSrgb.length >= 3) {
    const dl = srgbToLinearRgb(ov.deepSrgb);
    perDomainUniforms.uWaterDeepCol = { value: new THREE.Color(dl[0], dl[1], dl[2]) };
  }
  if (Number.isFinite(ov.foamDepthM)) {
    perDomainUniforms.uWaterFoamDepthM = { value: Number(ov.foamDepthM) };
  }

  return new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      ...sharedUniforms,
      ...waterUniforms,
      ...perDomainUniforms,
    },
    vertexShader: `
      uniform float uTime;
      uniform float uWaterWaveAmp;
      uniform float uWaterWaveFreq;
      varying vec3 vWPos;
      varying vec2 vUv;
      varying float vWave;
      varying float vViewZ;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float ampScale = uWaterWaveAmp / 0.055;
        float freqScale = uWaterWaveFreq / 0.28;
        float w = (sin(wp.x * 0.28 * freqScale + wp.z * 0.22 * freqScale + uTime * 1.9) * 0.055
                + cos(wp.x * 0.58 * freqScale - wp.z * 0.41 * freqScale - uTime * 1.4) * 0.032
                + sin(wp.x * 1.12 * freqScale + wp.z * 0.88 * freqScale + uTime * 2.4) * 0.014) * ampScale;
        wp.y += w;
        vWave = w;
        vWPos = wp.xyz;
        vec4 mvPos = viewMatrix * wp;
        vViewZ = -mvPos.z;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      #include <packing>
      uniform float uTime;
      uniform vec2 uResolution;
      uniform float uCameraNear;
      uniform float uCameraFar;
      uniform sampler2D tSceneColor;
      uniform sampler2D tSceneDepth;
      uniform sampler2D tPlanarRefl;
      uniform mat4 uPlanarReflMatrix;
      uniform float uPlanarReflValid;
      uniform float uPlanarWaterY;
      uniform vec3 uWaterAbsorption;
      uniform vec3 uWaterShallowCol;
      uniform vec3 uWaterDeepCol;
      uniform float uWaterFoamDepthM;
      uniform float uWaterWaveAmp;
      uniform float uWaterWaveFreq;
      uniform vec2 uWaterFlowVel;
      uniform float uWaterAeration;
      uniform float uWaterOpacityBase;
      uniform float uWaterAllowPlanarRefl;
      uniform vec3 uSunColorLin;
      uniform float uSunIntensity;

      // 3-Cascade CSM Shadow Receiving on Water
      uniform sampler2D uWaterShadowMap0;
      uniform sampler2D uWaterShadowMap1;
      uniform sampler2D uWaterShadowMap2;
      uniform mat4 uWaterShadowMat0;
      uniform mat4 uWaterShadowMat1;
      uniform mat4 uWaterShadowMat2;
      uniform vec3 uWaterShadowBias;
      uniform vec3 uV06CsmSplits;
      uniform vec3 uV06CsmBlends;
      uniform float uWaterShadowMapSize;
      uniform float uWaterShadowsReady;
      uniform float uV06DiagMode;

      ${V06_AERIAL_GLSL_HELPERS}

      varying vec3 vWPos;
      varying vec2 vUv;
      varying float vWave;
      varying float vViewZ;

      float wH(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float wN(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(wH(i),wH(i+vec2(1,0)),u.x), mix(wH(i+vec2(0,1)),wH(i+vec2(1,1)),u.x), u.y); }

      float sampleWaterCascade(sampler2D smap, mat4 smat, float bias, vec3 wPos) {
        vec4 sc = smat * vec4(wPos + vec3(0.0, 0.12, 0.0), 1.0);
        sc.xyz /= sc.w;
        if (sc.x < 0.005 || sc.x > 0.995 || sc.y < 0.005 || sc.y > 0.995 || sc.z < 0.0 || sc.z > 1.0) return 1.0;
        float cmp = sc.z + bias;
        float ts = 1.35 / max(uWaterShadowMapSize, 512.0);
        float s = 0.0;
        s += step(cmp, unpackRGBAToDepth(texture2D(smap, sc.xy + vec2(-ts, -ts))));
        s += step(cmp, unpackRGBAToDepth(texture2D(smap, sc.xy + vec2( ts, -ts))));
        s += step(cmp, unpackRGBAToDepth(texture2D(smap, sc.xy + vec2(-ts,  ts))));
        s += step(cmp, unpackRGBAToDepth(texture2D(smap, sc.xy + vec2( ts,  ts))));
        s += step(cmp, unpackRGBAToDepth(texture2D(smap, sc.xy)));
        return s * 0.2;
      }

      float evalWaterShadow(vec3 wPos, float viewDepth) {
        if (uWaterShadowsReady < 0.5) return 1.0;
        if (viewDepth <= uV06CsmSplits.x) {
          float s0 = sampleWaterCascade(uWaterShadowMap0, uWaterShadowMat0, uWaterShadowBias.x, wPos);
          float t01 = smoothstep(uV06CsmSplits.x - uV06CsmBlends.x, uV06CsmSplits.x, viewDepth);
          if (t01 > 0.001) {
            float s1 = sampleWaterCascade(uWaterShadowMap1, uWaterShadowMat1, uWaterShadowBias.y, wPos);
            return mix(s0, s1, t01);
          }
          return s0;
        }
        if (viewDepth <= uV06CsmSplits.y) {
          float s1 = sampleWaterCascade(uWaterShadowMap1, uWaterShadowMat1, uWaterShadowBias.y, wPos);
          float t12 = smoothstep(uV06CsmSplits.y - uV06CsmBlends.y, uV06CsmSplits.y, viewDepth);
          if (t12 > 0.001) {
            float s2 = sampleWaterCascade(uWaterShadowMap2, uWaterShadowMat2, uWaterShadowBias.z, wPos);
            return mix(s1, s2, t12);
          }
          return s1;
        }
        if (viewDepth <= uV06CsmSplits.z) {
          float s2 = sampleWaterCascade(uWaterShadowMap2, uWaterShadowMat2, uWaterShadowBias.z, wPos);
          float tFade = smoothstep(uV06CsmSplits.z - uV06CsmBlends.z, uV06CsmSplits.z, viewDepth);
          return mix(s2, 1.0, tFade);
        }
        return 1.0;
      }

      void main() {
        vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
        float opaqueDepthRaw = texture2D(tSceneDepth, screenUv).r;
        // Exact occlusion test against opaque scene depth buffer (prevents water drawing through terrain/piers)
        if (gl_FragCoord.z > opaqueDepthRaw + 0.000008) discard;

        float opaqueLinearZ = -perspectiveDepthToViewZ(opaqueDepthRaw, uCameraNear, uCameraFar);
        float waterColumnDist = max(opaqueLinearZ - vViewZ, 0.0);

        vec2 xz = vWPos.xz;
        float freqK = max(uWaterWaveFreq / 0.28, 0.35);
        vec2 ruv1 = xz * (0.42 * freqK) + uWaterFlowVel * uTime;
        vec2 ruv2 = xz * (1.15 * freqK) - uWaterFlowVel.yx * (uTime * 1.15);
        float ripGain = clamp(uWaterWaveAmp / 0.055, 0.25, 1.8);
        float nx = ((wN(ruv1) - 0.5) * 0.13 + (wN(ruv2) - 0.5) * 0.065 + (wN(xz * 3.1 + uTime * 0.4) - 0.5) * 0.025) * ripGain;
        float nz = ((wN(ruv1 * 1.29 + 5.1) - 0.5) * 0.13 + (wN(ruv2 * 1.43 - 3.7) - 0.5) * 0.065 + (wN(xz * 3.3 - uTime * 0.35) - 0.5) * 0.025) * ripGain;
        vec3 n = normalize(vec3(nx, 1.0, nz));

        if (uV06DiagMode >= 0.5 && uV06DiagMode < 1.5) {
          vec3 aSrgb = mix(uWaterShallowCol * 12.92, 1.055 * pow(max(uWaterShallowCol, vec3(1e-6)), vec3(1.0/2.4)) - 0.055, step(vec3(0.0031308), uWaterShallowCol));
          gl_FragColor = vec4(clamp(aSrgb, vec3(0.0), vec3(1.0)), 1.0);
          return;
        }
        if (uV06DiagMode >= 1.5 && uV06DiagMode < 2.5) {
          gl_FragColor = vec4(n * 0.5 + 0.5, 1.0);
          return;
        }

        vec3 sunN = normalize(uAerialSunDir);
        float shVis = evalWaterShadow(vWPos, vViewZ);
        if (uV06DiagMode > 4.5) {
          gl_FragColor = vec4(shVis, clamp(dot(n, sunN), 0.0, 1.0), 1.0, 1.0);
          return;
        }

        vec3 viewToCam = normalize(cameraPosition - vWPos);
        float ndv = clamp(dot(n, viewToCam), 0.0, 1.0);
        float om = 1.0 - ndv;
        float fres = clamp(0.02 + 0.98 * om * om * om * om * om, 0.02, 0.94);

        // Estimate vertical depth from ray water-column thickness (handles both open bay & elevated mill trough!)
        float isSkyBehind = step(0.99995, opaqueDepthRaw);
        float vertDepth = mix(waterColumnDist * max(abs(viewToCam.y), 0.22), 28.0, isSkyBehind);

        // Beer-Lambert depth-based coastal absorption + refracted seabed sample
        vec3 transmittanceRgb = exp(-vertDepth * uWaterAbsorption);
        vec2 refrUv = clamp(screenUv + n.xz * (0.018 * clamp(vertDepth * 0.25, 0.0, 1.0)), vec2(0.002), vec2(0.998));
        float refrDepthRaw = texture2D(tSceneDepth, refrUv).r;
        vec3 seabedCol = (refrDepthRaw > gl_FragCoord.z) ? texture2D(tSceneColor, refrUv).rgb : texture2D(tSceneColor, screenUv).rgb;
        float deepT = clamp(1.0 - exp(-vertDepth * 0.22), 0.0, 1.0);
        vec3 scatterBody = mix(uWaterShallowCol, uWaterDeepCol, deepT) * (0.36 + 0.64 * shVis);
        vec3 waterBody = mix(scatterBody, seabedCol * transmittanceRgb + scatterBody * (1.0 - transmittanceRgb), (1.0 - isSkyBehind) * 0.72);

        // Reflection: Physical Sky + Projective Planar Coastal Reflection (only when domain enables planar reflection)
        vec3 reflDir = reflect(-viewToCam, n);
        vec3 skyRefl = seedEvalPhysicalSkyRadiance(vec3(reflDir.x, max(reflDir.y, 0.01), reflDir.z), sunN);
        vec3 envRefl = skyRefl;
        if (uWaterAllowPlanarRefl > 0.5 && uPlanarReflValid > 0.5 && abs(vWPos.y - uPlanarWaterY) < 1.5) {
          vec4 projRefl = uPlanarReflMatrix * vec4(vWPos, 1.0);
          if (projRefl.w > 0.01) {
            vec2 reflUv = (projRefl.xy / projRefl.w) * 0.5 + 0.5;
            vec2 distUv = reflUv + n.xz * 0.032;
            float edgeFade = smoothstep(0.0, 0.06, distUv.x) * (1.0 - smoothstep(0.94, 1.0, distUv.x))
                           * smoothstep(0.0, 0.06, distUv.y) * (1.0 - smoothstep(0.94, 1.0, distUv.y));
            if (edgeFade > 0.001) {
              vec3 planarSample = texture2D(tPlanarRefl, clamp(distUv, vec2(0.002), vec2(0.998))).rgb;
              envRefl = mix(skyRefl, planarSample, edgeFade * 0.88);
            }
          }
        }

        // Crisp sun glint attenuated by 3-cascade shadow maps!
        float sunReflDot = max(dot(reflDir, sunN), 0.0);
        float specTight = pow(sunReflDot, 220.0) * 2.4;
        float specBroad = pow(sunReflDot, 28.0) * 0.24;
        vec3 sunGlint = uSunColorLin * (specTight + specBroad) * (0.28 * uSunIntensity) * shVis;

        // Domain-specific shoreline foam + wave crest foam + turbulent aeration (flume/river)
        float foamNoise = wN(xz * (1.1 * freqK) + uWaterFlowVel * (uTime * 1.4)) * 0.65 + wN(xz * (2.9 * freqK) - uTime * 0.45) * 0.35;
        float shoreBand = (1.0 - isSkyBehind) * (1.0 - smoothstep(0.05, max(uWaterFoamDepthM, 0.06), vertDepth));
        float shoreRipple = smoothstep(0.28, 0.72, sin(vertDepth * 7.5 - uTime * 2.6 + foamNoise * 4.0) * 0.5 + 0.5);
        float shoreFoam = clamp(shoreBand * (0.55 + 0.45 * shoreRipple) * smoothstep(0.26, 0.68, foamNoise + shoreBand * 0.35), 0.0, 0.90);
        float crestFoam = smoothstep(0.055, 0.088, abs(vWave)) * smoothstep(0.48, 0.84, foamNoise) * 0.35;
        float aerFoam = clamp(uWaterAeration * smoothstep(0.32, 0.78, foamNoise), 0.0, 0.75);
        float totalFoam = clamp(shoreFoam + crestFoam + aerFoam, 0.0, 0.94);
        vec3 foamLin = vec3(0.76, 0.82, 0.88) * (0.35 + 0.65 * shVis);

        vec3 col = mix(waterBody, envRefl, fres * 0.86) + sunGlint;
        col = mix(col, foamLin, totalFoam);
        col = seedApplyUnifiedAerial(col, vWPos, n);

        float alpha = clamp(uWaterOpacityBase + fres * 0.12 + totalFoam * 0.12, 0.68, 0.99);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

/**
 * Creates a distinct WebGL2 water ShaderMaterial for a resolved water domain profile
 * (`water_harbor`, `water_canal`, `water_flume`, `water_ocean`, `water_trough`, `water_bucket`,
 * or custom manifest water key) so distinct water meshes NEVER collapse onto one material.
 */
export function createV07WaterMaterialForProfile(THREE, sharedUniforms, waterUniforms, resolvedMaterial) {
  if (resolvedMaterial?.kind === 'waterfall') {
    return createV06WaterfallMaterial(THREE, sharedUniforms, waterUniforms);
  }
  const mat = createV06WaterMaterial(THREE, sharedUniforms, waterUniforms, resolvedMaterial?.params || {});
  mat.userData.materialKey = resolvedMaterial?.materialKey || 'water_unknown';
  mat.userData.waterDomain = resolvedMaterial?.domain || 'unknown';
  mat.userData.planarReflectionEnabled = Boolean(resolvedMaterial?.params?.planarReflectionEnabled);
  return mat;
}

/**
 * Depth-tested Volumetric Waterfall Material (Linear HDR Pre-Tonemap Aerial + Diagnostics).
 */
export function createV06WaterfallMaterial(THREE, sharedUniforms, waterUniforms) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
    uniforms: {
      ...sharedUniforms,
      uResolution: waterUniforms.uResolution,
      tSceneDepth: waterUniforms.tSceneDepth,
      uSunColorLin: waterUniforms.uSunColorLin,
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWPos;
      varying vec3 vWNorm;
      varying vec2 vUv;
      varying float vCollar;
      void main() {
        vUv = uv;
        float dropT = clamp(uv.y, 0.0, 1.0);
        vCollar = smoothstep(0.68, 1.0, dropT);
        vec3 p = position + normalize(normal) * (0.20 + vCollar * vCollar * 0.42);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWPos = wp.xyz;
        vWNorm = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec2 uResolution;
      uniform sampler2D tSceneDepth;
      uniform vec3 uSunColorLin;
      uniform float uV06DiagMode;
      ${V06_AERIAL_GLSL_HELPERS}
      varying vec3 vWPos;
      varying vec3 vWNorm;
      varying vec2 vUv;
      varying float vCollar;

      float wfH(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
      float wfN(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(wfH(i),wfH(i+vec2(1,0)),u.x), mix(wfH(i+vec2(0,1)),wfH(i+vec2(1,1)),u.x), u.y); }

      void main() {
        vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
        float opaqueDepthRaw = texture2D(tSceneDepth, screenUv).r;
        if (gl_FragCoord.z > opaqueDepthRaw + 0.00001) discard;

        if (uV06DiagMode >= 1.5 && uV06DiagMode < 2.5) {
          gl_FragColor = vec4(normalize(vWNorm) * 0.5 + 0.5, 1.0);
          return;
        }
        float dT = clamp(vUv.y, 0.0, 1.0);
        float st = wfN(vec2(vUv.x * 8.5, dT * 5.0 - uTime * 3.0)) * 0.65 + wfN(vec2(vUv.x * 4.0, dT * 2.5 - uTime * 2.0)) * 0.35;
        float aer = clamp((1.0 - smoothstep(0.0, 0.22, dT)) * 0.78 + smoothstep(0.32, 0.72, st) * 0.68 + vCollar * 0.85, 0.0, 1.0);
        vec3 baseLin = mix(vec3(0.03, 0.16, 0.24), vec3(0.76, 0.84, 0.90), aer);
        if (uV06DiagMode >= 0.5 && uV06DiagMode < 1.5) {
          gl_FragColor = vec4(pow(baseLin, vec3(1.0 / 2.2)), 1.0);
          return;
        }
        if (uV06DiagMode > 4.5) {
          gl_FragColor = vec4(1.0, 0.85, 1.0, 1.0);
          return;
        }
        float sunWrap = 0.45 + 0.55 * max(dot(normalize(vWNorm), normalize(uAerialSunDir)), 0.0);
        vec3 col = baseLin * mix(vec3(0.55, 0.68, 0.85), uSunColorLin * 1.25, sunWrap);
        col = seedApplyUnifiedAerial(col, vWPos, normalize(vWNorm));
        float ep = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
        gl_FragColor = vec4(col, clamp(0.84 * ep, 0.0, 0.96));
      }
    `,
  });
}

// ============================================================================
// 8. Post-Processing Pipeline: Screen-Space Depth AO + Bilateral Blur +
//    AgX / ACESFilmic Tonemap + Depth & Shadow/AO Diagnostics + GPU Metrics
// ============================================================================

export function createV06PostPipeline(THREE, renderer, width, height, sharedUniforms) {
  const gl = renderer.getContext();
  const hasHalfFloatRT = Boolean(
    renderer.capabilities.isWebGL2
    && (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))
  );
  const hdrType = hasHalfFloatRT ? THREE.HalfFloatType : THREE.UnsignedByteType;

  function makeOpaqueRT(w, h) {
    const dt = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    dt.format = THREE.DepthFormat;
    dt.minFilter = THREE.NearestFilter;
    dt.magFilter = THREE.NearestFilter;
    return new THREE.WebGLRenderTarget(w, h, {
      type: hdrType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false,
      depthTexture: dt,
    });
  }

  function makeColorRT(w, h, type = hdrType, withDepth = false) {
    return new THREE.WebGLRenderTarget(w, h, {
      type,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: withDepth,
      stencilBuffer: false,
    });
  }

  let curW = width;
  let curH = height;
  const aoDims = (w, h) => [Math.max(320, w >> 1), Math.max(180, h >> 1)];
  let [aoW, aoH] = aoDims(curW, curH);

  let opaqueTarget = makeOpaqueRT(curW, curH);
  let aoRawTarget = makeColorRT(aoW, aoH, THREE.UnsignedByteType, false);
  let aoBlurHTarget = makeColorRT(aoW, aoH, THREE.UnsignedByteType, false);
  let aoBlurTarget = makeColorRT(aoW, aoH, THREE.UnsignedByteType, false);
  let beautyHdrTarget = makeColorRT(curW, curH, hdrType, false);
  let shadowDiagTarget = makeColorRT(curW, curH, THREE.UnsignedByteType, true);
  let diagColorTarget = makeColorRT(curW, curH, THREE.UnsignedByteType, true);
  let waterReflTarget = makeColorRT(Math.max(256, (curW >> 1)), Math.max(144, (curH >> 1)), hdrType, true);

  // Small 320x180 probe targets for fast exact GPU metric readback (same-material contrast, crushed blacks, luma histogram)
  const PROBE_W = 320;
  const PROBE_H = 180;
  const probeBeautyTarget = makeColorRT(PROBE_W, PROBE_H, THREE.UnsignedByteType, false);
  const probeShadowTarget = makeColorRT(PROBE_W, PROBE_H, THREE.UnsignedByteType, false);
  const probeLinearLumaTarget = makeColorRT(PROBE_W, PROBE_H, THREE.UnsignedByteType, false);
  const probeSemanticTarget = makeColorRT(PROBE_W, PROBE_H, THREE.UnsignedByteType, true);
  const probeAlbedoTarget = makeColorRT(PROBE_W, PROBE_H, THREE.UnsignedByteType, true);

  const fsScene = new THREE.Scene();
  const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fsGeo = new THREE.PlaneGeometry(2, 2);
  const fsMesh = new THREE.Mesh(fsGeo, null);
  fsScene.add(fsMesh);

  // Pass 1: Multi-Tap Dual-Radius Screen-Space Depth AO (Half-Res Contact 1.15m + Architectural 4.2m)
  const depthAoMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      tDepth: { value: opaqueTarget.depthTexture },
      uResolution: { value: new THREE.Vector2(aoW, aoH) },
      uInvProj: { value: new THREE.Matrix4() },
      uProj: { value: new THREE.Matrix4() },
      uNear: { value: 0.18 },
      uFar: { value: 4800.0 },
      uNearRadius: { value: 1.15 },
      uFarRadius: { value: 4.2 },
      uIntensity: { value: 1.05 },
      uPower: { value: 1.2 },
      uMinFloor: { value: 0.28 },
      uFadeStart: { value: 135.0 },
      uFadeEnd: { value: 420.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tDepth;
      uniform vec2 uResolution;
      uniform mat4 uInvProj;
      uniform mat4 uProj;
      uniform float uNear;
      uniform float uFar;
      uniform float uNearRadius;
      uniform float uFarRadius;
      uniform float uIntensity;
      uniform float uPower;
      uniform float uMinFloor;
      uniform float uFadeStart;
      uniform float uFadeEnd;
      varying vec2 vUv;

      vec3 viewPosFromDepth(vec2 uv, float d) {
        vec4 clip = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
        vec4 v = uInvProj * clip;
        return v.xyz / max(v.w, 1e-6);
      }

      float interleavedGradNoise(vec2 p) {
        return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
      }

      void main() {
        float dC = texture2D(tDepth, vUv).r;
        if (dC >= 0.99998) {
          gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0);
          return;
        }
        vec3 pC = viewPosFromDepth(vUv, dC);
        float linearDepth = -pC.z;
        float distFade = 1.0 - smoothstep(uFadeStart, uFadeEnd, linearDepth);
        if (distFade <= 0.001) {
          gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0);
          return;
        }

        // Minimum-slope 4-neighbor normal reconstruction (eliminates edge halos!)
        vec2 texel = 1.0 / max(uResolution, vec2(1.0));
        vec3 pL = viewPosFromDepth(vUv - vec2(texel.x, 0.0), texture2D(tDepth, vUv - vec2(texel.x, 0.0)).r);
        vec3 pR = viewPosFromDepth(vUv + vec2(texel.x, 0.0), texture2D(tDepth, vUv + vec2(texel.x, 0.0)).r);
        vec3 pD = viewPosFromDepth(vUv - vec2(0.0, texel.y), texture2D(tDepth, vUv - vec2(0.0, texel.y)).r);
        vec3 pU = viewPosFromDepth(vUv + vec2(0.0, texel.y), texture2D(tDepth, vUv + vec2(0.0, texel.y)).r);
        vec3 dPdx = (abs(pR.z - pC.z) < abs(pC.z - pL.z)) ? (pR - pC) : (pC - pL);
        vec3 dPdy = (abs(pU.z - pC.z) < abs(pC.z - pD.z)) ? (pU - pC) : (pC - pD);
        vec3 nV = normalize(cross(dPdx, dPdy));
        if (dot(nV, -pC) < 0.0) nV = -nV;

        float jitter = interleavedGradNoise(gl_FragCoord.xy) * 6.2831853;
        float occSum = 0.0;
        const int NUM_TAPS = 16;

        float projScale = uProj[1][1] * 0.5;
        float pxRadiusNear = clamp((uNearRadius * projScale) / max(linearDepth, 0.5), 0.003, 0.045);
        float pxRadiusFar  = clamp((uFarRadius  * projScale) / max(linearDepth, 0.5), 0.008, 0.090);
        vec2 aspectFix = vec2(uResolution.y / max(uResolution.x, 1.0), 1.0);

        for (int i = 0; i < NUM_TAPS; i += 1) {
          float fi = float(i);
          float angle = jitter + fi * 2.39996323;
          float ringT = (fi + 0.5) / float(NUM_TAPS);
          bool isNearRing = (i < 8);
          float worldRad = isNearRing ? uNearRadius : uFarRadius;
          float uvRad = (isNearRing ? pxRadiusNear : pxRadiusFar) * (0.28 + 0.72 * fract(ringT * 2.0));
          vec2 off = vec2(cos(angle), sin(angle)) * uvRad * aspectFix;
          vec2 sUv = vUv + off;
          if (sUv.x < 0.001 || sUv.x > 0.999 || sUv.y < 0.001 || sUv.y > 0.999) continue;

          float dS = texture2D(tDepth, sUv).r;
          if (dS >= 0.99998) continue;
          vec3 pS = viewPosFromDepth(sUv, dS);
          vec3 diff = pS - pC;
          float dist = length(diff);
          if (dist < 0.02 || dist > worldRad * 1.45) continue;

          vec3 dir = diff / dist;
          float ndir = dot(nV, dir) - 0.10;
          if (ndir <= 0.0) continue;

          float rangeFalloff = 1.0 - smoothstep(worldRad * 0.45, worldRad * 1.45, dist);
          float weight = isNearRing ? 1.20 : 0.80;
          occSum += clamp(ndir, 0.0, 1.0) * rangeFalloff * weight;
        }

        float rawOcc = clamp((occSum / float(NUM_TAPS)) * uIntensity * 2.0, 0.0, 0.85);
        float ao = pow(clamp(1.0 - rawOcc, uMinFloor, 1.0), uPower);
        ao = mix(1.0, max(ao, uMinFloor), distFade);
        gl_FragColor = vec4(ao, ao, ao, 1.0);
      }
    `,
  });

  // Pass 2: Separable Depth-Aware Bilateral Blur (H + V = 10 taps total at half-res!)
  const bilateralAoMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      tAo: { value: aoRawTarget.texture },
      tDepth: { value: opaqueTarget.depthTexture },
      uResolution: { value: new THREE.Vector2(aoW, aoH) },
      uAxis: { value: new THREE.Vector2(1.0, 0.0) },
      uNear: { value: 0.18 },
      uFar: { value: 4800.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `
      #include <packing>
      uniform sampler2D tAo;
      uniform sampler2D tDepth;
      uniform vec2 uResolution;
      uniform vec2 uAxis;
      uniform float uNear;
      uniform float uFar;
      varying vec2 vUv;

      void main() {
        float dC = texture2D(tDepth, vUv).r;
        if (dC >= 0.99998) {
          gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0);
          return;
        }
        float zC = -perspectiveDepthToViewZ(dC, uNear, uFar);
        vec2 stepUv = (uAxis / max(uResolution, vec2(1.0))) * 1.35;
        float sum = 0.0;
        float wSum = 0.0;
        float depthScale = max(zC * 0.035, 0.45);
        for (int k = -2; k <= 2; k += 1) {
          vec2 sUv = clamp(vUv + stepUv * float(k), vec2(0.001), vec2(0.999));
          float dS = texture2D(tDepth, sUv).r;
          float zS = -perspectiveDepthToViewZ(dS, uNear, uFar);
          float wSpatial = exp(-float(k * k) * 0.25);
          float wDepth = exp(-abs(zS - zC) / depthScale);
          float w = wSpatial * wDepth;
          sum += texture2D(tAo, sUv).r * w;
          wSum += w;
        }
        float ao = sum / max(wSum, 1e-4);
        gl_FragColor = vec4(ao, ao, ao, 1.0);
      }
    `,
  });

  // Pass 3: Composite Screen-Space Depth AO onto Opaque Linear HDR (Aerial-Transmittance Aware)
  const aoCompositeMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      tOpaqueHdr: { value: opaqueTarget.texture },
      tAo: { value: aoBlurTarget.texture },
      tDepth: { value: opaqueTarget.depthTexture },
      uNear: { value: 0.18 },
      uFar: { value: 4800.0 },
      uAoEnabled: { value: 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `
      #include <packing>
      uniform sampler2D tOpaqueHdr;
      uniform sampler2D tAo;
      uniform sampler2D tDepth;
      uniform float uNear;
      uniform float uFar;
      uniform float uAoEnabled;
      varying vec2 vUv;

      void main() {
        vec4 hdr = texture2D(tOpaqueHdr, vUv);
        if (uAoEnabled < 0.5) {
          gl_FragColor = hdr;
          return;
        }
        float dRaw = texture2D(tDepth, vUv).r;
        if (dRaw >= 0.99998) {
          gl_FragColor = hdr;
          return;
        }
        float ao = texture2D(tAo, vUv).r;
        // Preserve sunlit brightness slightly more than shadowed crevices while keeping crisp contact darkening
        float luma = dot(hdr.rgb, vec3(0.2126, 0.7152, 0.0722));
        float brightProtect = clamp(luma * 0.28, 0.0, 0.32);
        float effAo = mix(ao, 1.0, brightProtect);
        gl_FragColor = vec4(hdr.rgb * effAo, hdr.a);
      }
    `,
  });

  // Pass 4: Final AgX / ACESFilmic Tonemap + Contrast/Saturation + Linear-to-sRGB Output
  const tonemapOutputMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      tHdr: { value: beautyHdrTarget.texture },
      uExposure: { value: 1.02 },
      uContrast: { value: 1.05 },
      uSaturation: { value: 1.04 },
      uUseAgX: { value: 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tHdr;
      uniform float uExposure;
      uniform float uContrast;
      uniform float uSaturation;
      uniform float uUseAgX;
      varying vec2 vUv;

      vec3 agxDefaultContrastApprox(vec3 x) {
        vec3 x2 = x * x;
        vec3 x4 = x2 * x2;
        return + 15.5 * x4 * x2
               - 40.14 * x4 * x
               + 31.96 * x4
               - 6.868 * x2 * x
               + 0.4298 * x2
               + 0.1191 * x
               - 0.00232;
      }

      vec3 applyAgX(vec3 color) {
        const mat3 LIN_SRGB_TO_REC2020 = mat3(
          vec3(0.6274, 0.0691, 0.0164),
          vec3(0.3293, 0.9195, 0.0880),
          vec3(0.0433, 0.0113, 0.8956)
        );
        const mat3 REC2020_TO_LIN_SRGB = mat3(
          vec3(1.6605, -0.1246, -0.0182),
          vec3(-0.5876, 1.1329, -0.1006),
          vec3(-0.0728, -0.0083, 1.1187)
        );
        const mat3 AgXInset = mat3(
          vec3(0.856627153315983, 0.137318972929847, 0.11189821299995),
          vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903),
          vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859)
        );
        const mat3 AgXOutset = mat3(
          vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826),
          vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294),
          vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405)
        );
        color = max(color, vec3(0.0)) * uExposure;
        color = LIN_SRGB_TO_REC2020 * color;
        color = AgXInset * color;
        color = max(color, vec3(1e-10));
        color = (log2(color) - (-12.47393)) / (4.026069 - (-12.47393));
        color = clamp(color, 0.0, 1.0);
        color = agxDefaultContrastApprox(color);
        color = AgXOutset * color;
        color = pow(max(color, vec3(0.0)), vec3(2.2));
        color = REC2020_TO_LIN_SRGB * color;
        return clamp(color, 0.0, 1.0);
      }

      vec3 applyACES(vec3 color) {
        const mat3 ACESIn = mat3(
          vec3(0.59719, 0.07600, 0.02840),
          vec3(0.35458, 0.90834, 0.13383),
          vec3(0.04823, 0.01566, 0.83777)
        );
        const mat3 ACESOut = mat3(
          vec3(1.60475, -0.10208, -0.00327),
          vec3(-0.53108, 1.10813, -0.07276),
          vec3(-0.07367, -0.00605, 1.07602)
        );
        vec3 v = ACESIn * (max(color, vec3(0.0)) * (uExposure / 0.6));
        vec3 a = v * (v + 0.0245786) - 0.000090537;
        vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
        return clamp(ACESOut * (a / b), 0.0, 1.0);
      }

      vec3 linToSrgb(vec3 c) {
        vec3 cl = clamp(c, 0.0, 1.0);
        return mix(cl * 12.92, 1.055 * pow(max(cl, vec3(1e-6)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), cl));
      }

      void main() {
        vec3 hdr = texture2D(tHdr, vUv).rgb;
        vec3 mapped = (uUseAgX > 0.5) ? applyAgX(hdr) : ((uUseAgX < -0.5) ? clamp(max(hdr, vec3(0.0)) * uExposure, 0.0, 1.0) : applyACES(hdr));
        // Subtle filmic contrast & saturation matching snapshot tonemap
        vec3 srgb = linToSrgb(mapped);
        srgb = clamp((srgb - 0.5) * uContrast + 0.5, 0.0, 1.0);
        float lum = dot(srgb, vec3(0.2126, 0.7152, 0.0722));
        srgb = clamp(mix(vec3(lum), srgb, uSaturation), 0.0, 1.0);
        gl_FragColor = vec4(srgb, 1.0);
      }
    `,
  });

  // Diagnostic Pass: Depth Visualization (Log-perceptual metric depth 0.15m..4800m)
  const depthVizMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      tDepth: { value: opaqueTarget.depthTexture },
      uNear: { value: 0.18 },
      uFar: { value: 4800.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `
      #include <packing>
      uniform sampler2D tDepth;
      uniform float uNear;
      uniform float uFar;
      varying vec2 vUv;
      void main() {
        float dRaw = texture2D(tDepth, vUv).r;
        if (dRaw >= 0.99998) {
          gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
          return;
        }
        float z = clamp(-perspectiveDepthToViewZ(dRaw, uNear, uFar), uNear, uFar);
        float normLog = log(1.0 + z * 0.035) / log(1.0 + uFar * 0.035);
        float v = clamp(1.0 - normLog, 0.02, 1.0);
        gl_FragColor = vec4(v, v, v, 1.0);
      }
    `,
  });

  // Diagnostic Pass: Combined 3-Cascade CSM Shadow + Screen-Space Depth AO Visualization
  const shadowAoVizMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      tShadowRaw: { value: shadowDiagTarget.texture },
      tAo: { value: aoBlurTarget.texture },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tShadowRaw;
      uniform sampler2D tAo;
      varying vec2 vUv;
      void main() {
        vec4 sh = texture2D(tShadowRaw, vUv);
        if (sh.a < 0.5) {
          gl_FragColor = vec4(0.06, 0.08, 0.12, 1.0);
          return;
        }
        float csmVis = sh.r;
        float sunNdl = sh.g;
        float bakedAo = sh.b;
        float ssao = texture2D(tAo, vUv).r;
        float directLit = csmVis * smoothstep(0.0, 0.14, sunNdl);
        float totalAo = clamp(bakedAo * ssao, 0.08, 1.0);
        // Clean lookdev AOV: sunlit unoccluded = white (~0.96), cast shadow + crevice = deep dark (~0.08)
        float combined = mix(0.10, 1.0, directLit) * totalAo;
        // Subtle cool-blue tint in pure shadow vs neutral bright white in sunlit so cast vs AO reads instantly
        vec3 col = mix(vec3(0.45, 0.62, 0.92), vec3(1.0, 0.98, 0.94), directLit) * combined;
        gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
      }
    `,
  });

  // Linear Radiance Probe Encoder (encodes linear luminance [0..4.0] into 8-bit R,G,B for fast readPixels)
  const linearLumaProbeMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: {
      tHdr: { value: beautyHdrTarget.texture },
      tAo: { value: aoBlurTarget.texture },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tHdr;
      uniform sampler2D tAo;
      varying vec2 vUv;
      void main() {
        vec3 hdr = max(texture2D(tHdr, vUv).rgb, vec3(0.0));
        float linLuma = dot(hdr, vec3(0.2126, 0.7152, 0.0722));
        // Encode linLuma in [0, 4.0] with 16-bit precision across RG, SSAO in B
        float normL = clamp(linLuma / 4.0, 0.0, 1.0);
        float hi = floor(normL * 255.0) / 255.0;
        float lo = fract(normL * 255.0);
        float ao = texture2D(tAo, vUv).r;
        gl_FragColor = vec4(hi, lo, ao, 1.0);
      }
    `,
  });

  // Downsample copy material for probe readback
  const copyMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    uniforms: { tSrc: { value: null } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `uniform sampler2D tSrc; varying vec2 vUv; void main() { gl_FragColor = texture2D(tSrc, vUv); }`,
  });

  function resize(w, h) {
    if (w === curW && h === curH) return;
    curW = w;
    curH = h;
    [aoW, aoH] = aoDims(curW, curH);
    opaqueTarget.dispose();
    aoRawTarget.dispose();
    aoBlurHTarget.dispose();
    aoBlurTarget.dispose();
    beautyHdrTarget.dispose();
    shadowDiagTarget.dispose();
    diagColorTarget.dispose();
    waterReflTarget.dispose();
    opaqueTarget = makeOpaqueRT(curW, curH);
    aoRawTarget = makeColorRT(aoW, aoH, THREE.UnsignedByteType, false);
    aoBlurHTarget = makeColorRT(aoW, aoH, THREE.UnsignedByteType, false);
    aoBlurTarget = makeColorRT(aoW, aoH, THREE.UnsignedByteType, false);
    beautyHdrTarget = makeColorRT(curW, curH, hdrType, false);
    shadowDiagTarget = makeColorRT(curW, curH, THREE.UnsignedByteType, true);
    diagColorTarget = makeColorRT(curW, curH, THREE.UnsignedByteType, true);
    waterReflTarget = makeColorRT(Math.max(256, (curW >> 1)), Math.max(144, (curH >> 1)), hdrType, true);

    depthAoMat.uniforms.tDepth.value = opaqueTarget.depthTexture;
    depthAoMat.uniforms.uResolution.value.set(aoW, aoH);
    bilateralAoMat.uniforms.tAo.value = aoRawTarget.texture;
    bilateralAoMat.uniforms.tDepth.value = opaqueTarget.depthTexture;
    bilateralAoMat.uniforms.uResolution.value.set(aoW, aoH);
    aoCompositeMat.uniforms.tOpaqueHdr.value = opaqueTarget.texture;
    aoCompositeMat.uniforms.tAo.value = aoBlurTarget.texture;
    aoCompositeMat.uniforms.tDepth.value = opaqueTarget.depthTexture;
    tonemapOutputMat.uniforms.tHdr.value = beautyHdrTarget.texture;
    depthVizMat.uniforms.tDepth.value = opaqueTarget.depthTexture;
    shadowAoVizMat.uniforms.tShadowRaw.value = shadowDiagTarget.texture;
    shadowAoVizMat.uniforms.tAo.value = aoBlurTarget.texture;
    linearLumaProbeMat.uniforms.tHdr.value = beautyHdrTarget.texture;
    linearLumaProbeMat.uniforms.tAo.value = aoBlurTarget.texture;
  }

  function runFullScreenPass(mat, target) {
    fsMesh.material = mat;
    renderer.setRenderTarget(target);
    renderer.clear(true, true, true);
    renderer.render(fsScene, fsCam);
  }

  function blitTextureToScreen(tex) {
    copyMat.uniforms.tSrc.value = tex;
    runFullScreenPass(copyMat, null);
  }

  function renderDepthAoPasses(camera, frame) {
    depthAoMat.uniforms.tDepth.value = opaqueTarget.depthTexture;
    depthAoMat.uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
    depthAoMat.uniforms.uProj.value.copy(camera.projectionMatrix);
    depthAoMat.uniforms.uNear.value = camera.near;
    depthAoMat.uniforms.uFar.value = camera.far;
    depthAoMat.uniforms.uNearRadius.value = frame.ao.nearRadiusM;
    depthAoMat.uniforms.uFarRadius.value = frame.ao.farRadiusM;
    depthAoMat.uniforms.uIntensity.value = frame.ao.intensity;
    depthAoMat.uniforms.uPower.value = frame.ao.power;
    depthAoMat.uniforms.uMinFloor.value = frame.ao.minFloor ?? 0.28;
    depthAoMat.uniforms.uFadeStart.value = frame.ao.fadeStartM;
    depthAoMat.uniforms.uFadeEnd.value = frame.ao.fadeEndM;

    runFullScreenPass(depthAoMat, aoRawTarget);

    // Separable Horizontal then Vertical depth-aware bilateral blur
    bilateralAoMat.uniforms.tAo.value = aoRawTarget.texture;
    bilateralAoMat.uniforms.tDepth.value = opaqueTarget.depthTexture;
    bilateralAoMat.uniforms.uNear.value = camera.near;
    bilateralAoMat.uniforms.uFar.value = camera.far;
    bilateralAoMat.uniforms.uAxis.value.set(1.0, 0.0);
    runFullScreenPass(bilateralAoMat, aoBlurHTarget);

    bilateralAoMat.uniforms.tAo.value = aoBlurHTarget.texture;
    bilateralAoMat.uniforms.uAxis.value.set(0.0, 1.0);
    runFullScreenPass(bilateralAoMat, aoBlurTarget);

    aoCompositeMat.uniforms.tOpaqueHdr.value = opaqueTarget.texture;
    aoCompositeMat.uniforms.tAo.value = aoBlurTarget.texture;
    aoCompositeMat.uniforms.tDepth.value = opaqueTarget.depthTexture;
    aoCompositeMat.uniforms.uNear.value = camera.near;
    aoCompositeMat.uniforms.uFar.value = camera.far;
    aoCompositeMat.uniforms.uAoEnabled.value = frame.ao.enabled ? 1.0 : 0.0;
    runFullScreenPass(aoCompositeMat, beautyHdrTarget);
  }

  function tonemapModeUniform(operator) {
    if (operator === 'AgX') return 1.0;
    if (operator === 'Linear') return -1.0;
    return 0.0;
  }

  function renderTonemapToScreen(frame) {
    tonemapOutputMat.uniforms.tHdr.value = beautyHdrTarget.texture;
    tonemapOutputMat.uniforms.uExposure.value = frame.tonemap.exposure;
    tonemapOutputMat.uniforms.uContrast.value = frame.tonemap.contrast;
    tonemapOutputMat.uniforms.uSaturation.value = frame.tonemap.saturation;
    tonemapOutputMat.uniforms.uUseAgX.value = tonemapModeUniform(frame.tonemap.operator);
    runFullScreenPass(tonemapOutputMat, null);
  }

  function renderDepthDiagnosticToScreen(camera) {
    depthVizMat.uniforms.tDepth.value = opaqueTarget.depthTexture;
    depthVizMat.uniforms.uNear.value = camera.near;
    depthVizMat.uniforms.uFar.value = camera.far;
    runFullScreenPass(depthVizMat, null);
  }

  function renderShadowAoDiagnosticToScreen() {
    shadowAoVizMat.uniforms.tShadowRaw.value = shadowDiagTarget.texture;
    shadowAoVizMat.uniforms.tAo.value = aoBlurTarget.texture;
    runFullScreenPass(shadowAoVizMat, null);
  }

  function measureMetrics(frame, opts = {}) {
    // 1. Render downsampled tonemapped beauty to probeBeautyTarget
    tonemapOutputMat.uniforms.tHdr.value = beautyHdrTarget.texture;
    tonemapOutputMat.uniforms.uExposure.value = frame.tonemap.exposure;
    tonemapOutputMat.uniforms.uContrast.value = frame.tonemap.contrast;
    tonemapOutputMat.uniforms.uSaturation.value = frame.tonemap.saturation;
    tonemapOutputMat.uniforms.uUseAgX.value = tonemapModeUniform(frame.tonemap.operator);
    runFullScreenPass(tonemapOutputMat, probeBeautyTarget);

    // 2. Downsample shadowDiagTarget -> probeShadowTarget
    copyMat.uniforms.tSrc.value = shadowDiagTarget.texture;
    runFullScreenPass(copyMat, probeShadowTarget);

    // 3. Encode linear HDR radiance + SSAO -> probeLinearLumaTarget
    linearLumaProbeMat.uniforms.tHdr.value = beautyHdrTarget.texture;
    linearLumaProbeMat.uniforms.tAo.value = aoBlurTarget.texture;
    runFullScreenPass(linearLumaProbeMat, probeLinearLumaTarget);

    const nPix = PROBE_W * PROBE_H;
    const beautyBuf = new Uint8Array(nPix * 4);
    const shadowBuf = new Uint8Array(nPix * 4);
    const linBuf = new Uint8Array(nPix * 4);

    renderer.readRenderTargetPixels(probeBeautyTarget, 0, 0, PROBE_W, PROBE_H, beautyBuf);
    renderer.readRenderTargetPixels(probeShadowTarget, 0, 0, PROBE_W, PROBE_H, shadowBuf);
    renderer.readRenderTargetPixels(probeLinearLumaTarget, 0, 0, PROBE_W, PROBE_H, linBuf);

    let semanticBuf = null;
    if (opts.hasSemanticProbe) {
      semanticBuf = new Uint8Array(nPix * 4);
      renderer.readRenderTargetPixels(probeSemanticTarget, 0, 0, PROBE_W, PROBE_H, semanticBuf);
    }
    let albedoBuf = null;
    if (opts.hasAlbedoProbe) {
      albedoBuf = new Uint8Array(nPix * 4);
      renderer.readRenderTargetPixels(probeAlbedoTarget, 0, 0, PROBE_W, PROBE_H, albedoBuf);
    }
    renderer.setRenderTarget(null);

    const telemetry = computeMaterialContrastTelemetry(
      {
        beautyBuf,
        shadowBuf,
        linearLumaBuf: linBuf,
        materialIdBuf: semanticBuf,
        albedoBuf,
      },
      {
        pixelCount: nPix,
        semanticClasses: SEMANTIC_CLASSES,
        minSamplesPerBucket: 12,
      }
    );

    const fallbackLitRatio = estimateLitToShadowRatio(frame, [0, 1, 0]).ratio;
    return {
      ...telemetry,
      lit_to_shadow_ratio: telemetry.lit_to_shadow_ratio !== null
        ? telemetry.lit_to_shadow_ratio
        : Number(fallbackLitRatio.toFixed(2)),
      lit_to_shadow_display_ratio: telemetry.lit_to_shadow_display_ratio !== null
        ? telemetry.lit_to_shadow_display_ratio
        : 0,
      hdr_render_target_type: hasHalfFloatRT ? 'RGBA16F' : 'RGBA8',
    };
  }

  return {
    get opaqueTarget() { return opaqueTarget; },
    get aoBlurTarget() { return aoBlurTarget; },
    get beautyHdrTarget() { return beautyHdrTarget; },
    get shadowDiagTarget() { return shadowDiagTarget; },
    get diagColorTarget() { return diagColorTarget; },
    get waterReflTarget() { return waterReflTarget; },
    get probeSemanticTarget() { return probeSemanticTarget; },
    get probeAlbedoTarget() { return probeAlbedoTarget; },
    resize,
    blitTextureToScreen,
    renderDepthAoPasses,
    renderTonemapToScreen,
    renderDepthDiagnosticToScreen,
    renderShadowAoDiagnosticToScreen,
    measureMetrics,
  };
}

/**
 * Helper to query honest WebGL2 backend renderer identification from an active WebGLRenderer.
 */
export function queryHonestGlProvenance(renderer) {
  const gl = renderer.getContext();
  let glRenderer = 'unknown';
  let glVendor = 'unknown';
  let glVersion = 'unknown';
  try {
    glVersion = String(gl.getParameter(gl.VERSION) || 'unknown');
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      glRenderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || gl.getParameter(gl.RENDERER) || 'unknown');
      glVendor = String(gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) || gl.getParameter(gl.VENDOR) || 'unknown');
    } else {
      glRenderer = String(gl.getParameter(gl.RENDERER) || 'unknown');
      glVendor = String(gl.getParameter(gl.VENDOR) || 'unknown');
    }
  } catch (_err) {
    // Non-fatal fallback
  }
  return {
    backend: PROOF_BACKEND_LABEL,
    is_native_godot_forward_plus: false,
    forward_plus_equivalent: false,
    gl_renderer: glRenderer,
    gl_vendor: glVendor,
    gl_version: glVersion,
  };
}
