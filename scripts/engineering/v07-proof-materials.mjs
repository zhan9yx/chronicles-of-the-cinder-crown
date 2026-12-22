/**
 * v0.7.0 WebGL2 Diagnostic Proof Material Resolution, Alpha-Scissor Foliage Cutout,
 * Multi-Domain Water Profiles, Fidelity Warnings, and Same-Material Contrast Telemetry
 * (WP-070-F).
 *
 * Isomorphic ES module (zero Node-only imports):
 *  - Pure resolution, warning, texture-data, and pixel-buffer telemetry functions run
 *    directly in Node.js (unit tests and proof report orchestration).
 *  - Three.js GPU DataTexture / material builders accept `THREE` and run inside the
 *    headless Chromium WebGL2 harness.
 *
 * Honest Provenance:
 *  This module strictly supports diagnostic WebGL2 reconstruction and NEVER claims
 *  equivalence to native Godot 4.7 Forward+ (Metal/Vulkan/D3D12) rendering.
 */

export const PROOF_BACKEND_LABEL = 'WebGL2 Reconstruction (Chromium)';

export const PROOF_SEMANTIC_CLASSES = Object.freeze([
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

export const FORWARD_PLUS_UNSUPPORTED_FEATURES = Object.freeze({
  sdfgi: Object.freeze({
    feature: 'sdfgi',
    godot_feature: 'Environment.sdfgi_enabled (Forward+ 6-cascade SDFGI)',
    proxy_status: 'not_supported_in_webgl2_diagnostic',
    detail: 'WebGL2 Chromium diagnostic proxy cannot execute Godot SDFGI diffuse/specular indirect bounce.',
  }),
  ssil: Object.freeze({
    feature: 'ssil',
    godot_feature: 'Environment.ssil_enabled (Forward+ SSIL)',
    proxy_status: 'not_supported_in_webgl2_diagnostic',
    detail: 'WebGL2 Chromium diagnostic proxy cannot execute Godot screen-space indirect lighting (SSIL).',
  }),
  volumetric_fog_froxels: Object.freeze({
    feature: 'volumetric_fog_froxels',
    godot_feature: 'Environment.volumetric_fog_enabled / FogVolume froxel integration',
    proxy_status: 'approximated_analytic_aerial_only',
    detail: '3D froxel volumetric fog and local light shafts are unavailable in WebGL2 reconstruction.',
  }),
  screen_space_reflections: Object.freeze({
    feature: 'screen_space_reflections',
    godot_feature: 'Environment.ssr_enabled (Forward+ SSR)',
    proxy_status: 'not_supported_in_webgl2_diagnostic',
    detail: 'Screen-space raymarched reflections are unavailable in WebGL2 reconstruction.',
  }),
  forward_plus_hdr_bloom: Object.freeze({
    feature: 'forward_plus_hdr_bloom',
    godot_feature: 'Environment.glow_enabled multi-mip HDR bloom',
    proxy_status: 'omitted_in_webgl2_diagnostic',
    detail: 'Multi-mip Forward+ HDR bloom chain is omitted in WebGL2 reconstruction.',
  }),
  godot_4split_pssm_shadows: Object.freeze({
    feature: 'godot_4split_pssm_shadows',
    godot_feature: 'DirectionalLight3D 4-split PSSM cascades (Forward+)',
    proxy_status: 'approximated_3_cascade_webgl2_csm',
    detail: 'WebGL2 proxy uses 3-cascade 2048^2 PCFSoft shadows instead of native Godot 4-split 4096^2 PSSM.',
  }),
  rd_compute_mls_mpm_fluid: Object.freeze({
    feature: 'rd_compute_mls_mpm_fluid',
    godot_feature: 'RenderingDevice MLS-MPM compute + bilateral depth splat CompositorEffect',
    proxy_status: 'not_supported_in_webgl2_diagnostic',
    detail: 'Vulkan/Metal compute fluid depth-splat compositing requires native Forward+ desktop execution.',
  }),
  screen_space_water_refraction_and_caustics: Object.freeze({
    feature: 'screen_space_water_refraction_and_caustics',
    godot_feature: 'seed_water_surface.gdshader / river_surface.gdshader native optics',
    proxy_status: 'approximated_domain_webgl2_water',
    detail: 'Native Godot screen refraction, bathymetry caustics, and Snell TIR are approximated per domain.',
  }),
});

// ============================================================================
// 1. Distinct Multi-Domain Water Optical Profiles (ZERO Single-Water Collapse)
// ============================================================================

export const WATER_DOMAIN_PROFILES = Object.freeze({
  water_harbor: Object.freeze({
    materialKey: 'water_harbor',
    kind: 'water',
    domain: 'harbor',
    label: 'Harbor Bay & Channel Water',
    isWaterfall: false,
    receiveShadow: true,
    castShadow: false,
    doubleSided: true,
    params: Object.freeze({
      f0: 0.02,
      absorptionRgb: Object.freeze([0.42, 0.13, 0.08]),
      shallowSrgb: Object.freeze([0.10, 0.36, 0.40]),
      deepSrgb: Object.freeze([0.03, 0.11, 0.19]),
      foamDepthM: 1.25,
      waveAmplitude: 0.048,
      waveFrequency: 0.32,
      flowSpeed: Object.freeze([0.18, -0.14]),
      aerationBoost: 0.0,
      opacityBase: 0.88,
      roughness: 0.08,
      planarReflectionEnabled: true,
      planarWaterY: 0.0,
    }),
  }),
  water_ocean: Object.freeze({
    materialKey: 'water_ocean',
    kind: 'water',
    domain: 'ocean',
    label: 'Open Outer Sea & Ocean Horizon',
    isWaterfall: false,
    receiveShadow: true,
    castShadow: false,
    doubleSided: true,
    params: Object.freeze({
      f0: 0.02,
      absorptionRgb: Object.freeze([0.50, 0.15, 0.055]),
      shallowSrgb: Object.freeze([0.05, 0.26, 0.42]),
      deepSrgb: Object.freeze([0.014, 0.07, 0.175]),
      foamDepthM: 1.75,
      waveAmplitude: 0.095,
      waveFrequency: 0.20,
      flowSpeed: Object.freeze([0.28, -0.22]),
      aerationBoost: 0.06,
      opacityBase: 0.93,
      roughness: 0.12,
      planarReflectionEnabled: true,
      planarWaterY: 0.0,
    }),
  }),
  water_canal: Object.freeze({
    materialKey: 'water_canal',
    kind: 'water',
    domain: 'canal',
    label: 'Urban Stone Canal & Quay Channel',
    isWaterfall: false,
    receiveShadow: true,
    castShadow: false,
    doubleSided: true,
    params: Object.freeze({
      f0: 0.02,
      absorptionRgb: Object.freeze([0.36, 0.16, 0.13]),
      shallowSrgb: Object.freeze([0.14, 0.42, 0.37]),
      deepSrgb: Object.freeze([0.04, 0.17, 0.18]),
      foamDepthM: 0.72,
      waveAmplitude: 0.022,
      waveFrequency: 0.68,
      flowSpeed: Object.freeze([0.56, 0.14]),
      aerationBoost: 0.08,
      opacityBase: 0.84,
      roughness: 0.10,
      planarReflectionEnabled: false,
      planarWaterY: null,
    }),
  }),
  water_flume: Object.freeze({
    materialKey: 'water_flume',
    kind: 'water',
    domain: 'flume',
    label: 'Fast Aerated Mill Flume & Sluice Race',
    isWaterfall: false,
    receiveShadow: true,
    castShadow: false,
    doubleSided: true,
    params: Object.freeze({
      f0: 0.022,
      absorptionRgb: Object.freeze([0.28, 0.10, 0.07]),
      shallowSrgb: Object.freeze([0.22, 0.52, 0.56]),
      deepSrgb: Object.freeze([0.06, 0.23, 0.30]),
      foamDepthM: 0.95,
      waveAmplitude: 0.036,
      waveFrequency: 1.48,
      flowSpeed: Object.freeze([1.35, 0.22]),
      aerationBoost: 0.34,
      opacityBase: 0.86,
      roughness: 0.16,
      planarReflectionEnabled: false,
      planarWaterY: null,
    }),
  }),
  water_river: Object.freeze({
    materialKey: 'water_river',
    kind: 'water',
    domain: 'river',
    label: 'Mountain River & Gorge Stream',
    isWaterfall: false,
    receiveShadow: true,
    castShadow: false,
    doubleSided: true,
    params: Object.freeze({
      f0: 0.02,
      absorptionRgb: Object.freeze([0.32, 0.12, 0.09]),
      shallowSrgb: Object.freeze([0.16, 0.46, 0.44]),
      deepSrgb: Object.freeze([0.04, 0.19, 0.24]),
      foamDepthM: 0.85,
      waveAmplitude: 0.030,
      waveFrequency: 0.95,
      flowSpeed: Object.freeze([0.85, 0.18]),
      aerationBoost: 0.18,
      opacityBase: 0.85,
      roughness: 0.11,
      planarReflectionEnabled: false,
      planarWaterY: null,
    }),
  }),
  water_trough: Object.freeze({
    materialKey: 'water_trough',
    kind: 'water',
    domain: 'trough',
    label: 'Shallow Stone Mill Trough Basin',
    isWaterfall: false,
    receiveShadow: true,
    castShadow: false,
    doubleSided: true,
    params: Object.freeze({
      f0: 0.02,
      absorptionRgb: Object.freeze([0.24, 0.08, 0.05]),
      shallowSrgb: Object.freeze([0.18, 0.52, 0.58]),
      deepSrgb: Object.freeze([0.06, 0.24, 0.32]),
      foamDepthM: 0.24,
      waveAmplitude: 0.008,
      waveFrequency: 1.90,
      flowSpeed: Object.freeze([0.12, 0.05]),
      aerationBoost: 0.10,
      opacityBase: 0.76,
      roughness: 0.06,
      planarReflectionEnabled: false,
      planarWaterY: null,
    }),
  }),
  water_bucket: Object.freeze({
    materialKey: 'water_bucket',
    kind: 'water',
    domain: 'bucket',
    label: 'Contained Bucket Water Surface',
    isWaterfall: false,
    receiveShadow: true,
    castShadow: false,
    doubleSided: true,
    params: Object.freeze({
      f0: 0.02,
      absorptionRgb: Object.freeze([0.20, 0.07, 0.04]),
      shallowSrgb: Object.freeze([0.22, 0.56, 0.62]),
      deepSrgb: Object.freeze([0.08, 0.28, 0.36]),
      foamDepthM: 0.08,
      waveAmplitude: 0.003,
      waveFrequency: 2.60,
      flowSpeed: Object.freeze([0.04, 0.02]),
      aerationBoost: 0.04,
      opacityBase: 0.72,
      roughness: 0.05,
      planarReflectionEnabled: false,
      planarWaterY: null,
    }),
  }),
  water_waterfall: Object.freeze({
    materialKey: 'water_waterfall',
    kind: 'waterfall',
    domain: 'waterfall',
    label: 'Volumetric Aerated Waterfall Curtain',
    isWaterfall: true,
    receiveShadow: false,
    castShadow: false,
    doubleSided: true,
    params: Object.freeze({
      f0: 0.02,
      absorptionRgb: Object.freeze([0.22, 0.09, 0.06]),
      shallowSrgb: Object.freeze([0.76, 0.84, 0.90]),
      deepSrgb: Object.freeze([0.03, 0.16, 0.24]),
      foamDepthM: 1.0,
      waveAmplitude: 0.0,
      waveFrequency: 1.0,
      flowSpeed: Object.freeze([0.0, -3.0]),
      aerationBoost: 0.82,
      opacityBase: 0.84,
      roughness: 0.22,
      planarReflectionEnabled: false,
      planarWaterY: null,
    }),
  }),
});

const WATER_KEY_ALIASES = Object.freeze({
  water_harbor: 'water_harbor',
  harbor: 'water_harbor',
  harbor_water: 'water_harbor',
  harbor_bay: 'water_harbor',
  harbor_channel: 'water_harbor',
  water_ocean: 'water_ocean',
  ocean: 'water_ocean',
  ocean_water: 'water_ocean',
  outer_sea: 'water_ocean',
  outer_ocean: 'water_ocean',
  sea: 'water_ocean',
  water_canal: 'water_canal',
  canal: 'water_canal',
  canal_water: 'water_canal',
  water_flume: 'water_flume',
  flume: 'water_flume',
  flume_water: 'water_flume',
  mill_flume: 'water_flume',
  mill_race: 'water_flume',
  sluice_flume: 'water_flume',
  water_river: 'water_river',
  river: 'water_river',
  river_water: 'water_river',
  river_surface: 'water_river',
  stream: 'water_river',
  water_trough: 'water_trough',
  trough: 'water_trough',
  trough_water: 'water_trough',
  water_bucket: 'water_bucket',
  bucket: 'water_bucket',
  bucket_water: 'water_bucket',
  water_waterfall: 'water_waterfall',
  waterfall: 'water_waterfall',
  waterfall_volume: 'water_waterfall',
});

export const BUILTIN_PROOF_MATERIALS = Object.freeze({
  ...WATER_DOMAIN_PROFILES,
  terrain_v5: Object.freeze({
    materialKey: 'terrain_v5',
    kind: 'terrain_v5',
    domain: 'terrain',
    alphaMode: 'opaque',
    alphaTest: 0,
    doubleSided: false,
    castShadow: true,
    receiveShadow: true,
  }),
  terrain_triplanar_pbr: Object.freeze({
    materialKey: 'terrain_triplanar_pbr',
    kind: 'terrain_v5',
    domain: 'terrain',
    alphaMode: 'opaque',
    alphaTest: 0,
    doubleSided: false,
    castShadow: true,
    receiveShadow: true,
  }),
  horizon_v5: Object.freeze({
    materialKey: 'horizon_v5',
    kind: 'horizon_v5',
    domain: 'horizon',
    alphaMode: 'opaque',
    alphaTest: 0,
    doubleSided: false,
    castShadow: true,
    receiveShadow: true,
  }),
  cobble_street: Object.freeze({
    materialKey: 'cobble_street',
    kind: 'cobble',
    domain: 'masonry_street',
    alphaMode: 'opaque',
    alphaTest: 0,
    doubleSided: false,
    castShadow: true,
    receiveShadow: true,
    params: Object.freeze({ matId: 2, role: 0.25 }),
  }),
  cobble_wall: Object.freeze({
    materialKey: 'cobble_wall',
    kind: 'cobble',
    domain: 'masonry_wall',
    alphaMode: 'opaque',
    alphaTest: 0,
    doubleSided: false,
    castShadow: true,
    receiveShadow: true,
    params: Object.freeze({ matId: 3, role: 0.0 }),
  }),
  cobble_ashlar_relief: Object.freeze({
    materialKey: 'cobble_ashlar_relief',
    kind: 'cobble',
    domain: 'masonry_wall',
    alphaMode: 'opaque',
    alphaTest: 0,
    doubleSided: false,
    castShadow: true,
    receiveShadow: true,
    params: Object.freeze({ matId: 3, role: 0.0 }),
  }),
  foliage_grass_card: Object.freeze({
    materialKey: 'foliage_grass_card',
    kind: 'foliage_card',
    domain: 'grass_card',
    bladeMaskMode: 'grass_blade_32x32',
    alphaMode: 'scissor',
    alphaTest: 0.42,
    doubleSided: true,
    castShadow: false,
    receiveShadow: true,
    params: Object.freeze({ roughness: 0.84, metalness: 0.0 }),
  }),
  foliage_wildflower_card: Object.freeze({
    materialKey: 'foliage_wildflower_card',
    kind: 'foliage_card',
    domain: 'wildflower_card',
    bladeMaskMode: 'wildflower_blade_32x32',
    alphaMode: 'scissor',
    alphaTest: 0.42,
    doubleSided: true,
    castShadow: false,
    receiveShadow: true,
    params: Object.freeze({ roughness: 0.82, metalness: 0.0 }),
  }),
  foliage_leaf_sprig: Object.freeze({
    materialKey: 'foliage_leaf_sprig',
    kind: 'foliage_card',
    domain: 'leaf_sprig',
    bladeMaskMode: 'voxel_leaf_sprig',
    alphaMode: 'scissor',
    alphaTest: 0.48,
    doubleSided: true,
    castShadow: true,
    receiveShadow: true,
    params: Object.freeze({ roughness: 0.74, metalness: 0.0 }),
  }),
  voxel_atlas_pbr: Object.freeze({
    materialKey: 'voxel_atlas_pbr',
    kind: 'standard',
    domain: 'voxel_atlas',
    alphaMode: 'opaque',
    alphaTest: 0,
    doubleSided: false,
    castShadow: true,
    receiveShadow: true,
  }),
  standard_pbr: Object.freeze({
    materialKey: 'standard_pbr',
    kind: 'standard',
    domain: 'standard',
    alphaMode: 'opaque',
    alphaTest: 0,
    doubleSided: false,
    castShadow: true,
    receiveShadow: true,
  }),
});

export class ProofMaterialError extends Error {
  constructor(resolution) {
    const errInfo = resolution?.error || {};
    super(errInfo.message || 'Proof material resolution failed');
    this.name = 'ProofMaterialError';
    this.code = errInfo.code || 'PROOF_MATERIAL_ERROR';
    this.materialKey = errInfo.materialKey ?? resolution?.materialKey ?? null;
    this.surfaceName = errInfo.surfaceName || 'unknown_surface';
    this.resolution = resolution || null;
  }
}

// ============================================================================
// 2. Normalization & Surface Classification Helpers
// ============================================================================

export function normalizeCastShadowFlag(raw, defaultValue = true) {
  if (raw === undefined || raw === null) {
    return { value: Boolean(defaultValue), explicit: false };
  }
  if (typeof raw === 'boolean') {
    return { value: raw, explicit: true };
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    // Godot GeometryInstance3D.ShadowCastingSetting: 0 = OFF, 1 = ON, 2 = DOUBLE_SIDED, 3 = SHADOWS_ONLY
    return { value: raw !== 0, explicit: true };
  }
  if (typeof raw === 'string') {
    const s = raw.trim().toLowerCase();
    if (s === 'off' || s === 'false' || s === '0' || s === 'none' || s === 'disabled' || s === 'shadow_casting_setting_off') {
      return { value: false, explicit: true };
    }
    if (s === 'on' || s === 'true' || s === '1' || s === '2' || s === '3' || s === 'double_sided' || s === 'shadows_only') {
      return { value: true, explicit: true };
    }
  }
  return { value: Boolean(defaultValue), explicit: false };
}

export function normalizeReceiveShadowFlag(raw, defaultValue = true) {
  if (raw === undefined || raw === null) {
    return { value: Boolean(defaultValue), explicit: false };
  }
  if (typeof raw === 'boolean') {
    return { value: raw, explicit: true };
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return { value: raw !== 0, explicit: true };
  }
  if (typeof raw === 'string') {
    const s = raw.trim().toLowerCase();
    if (s === 'false' || s === '0' || s === 'off' || s === 'no') {
      return { value: false, explicit: true };
    }
    if (s === 'true' || s === '1' || s === 'on' || s === 'yes') {
      return { value: true, explicit: true };
    }
  }
  return { value: Boolean(defaultValue), explicit: false };
}

export function normalizeAlphaMode(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  const s = String(raw).trim().toLowerCase();
  if (s === 'scissor' || s === 'alpha_scissor' || s === 'mask' || s === 'alpha_mask' || s === 'cutout' || s === 'alpha_test') {
    return 'scissor';
  }
  if (s === 'blend' || s === 'alpha_blend' || s === 'translucent' || s === 'transparent') {
    return 'blend';
  }
  if (s === 'opaque' || s === 'disabled' || s === 'none' || s === 'solid') {
    return 'opaque';
  }
  return null;
}

function lookupMapOrObject(container, key) {
  if (!container || !key) return null;
  if (container instanceof Map) {
    return container.get(key) || container.get(String(key).toLowerCase()) || null;
  }
  if (typeof container === 'object') {
    if (Object.prototype.hasOwnProperty.call(container, key)) return container[key];
    const low = String(key).toLowerCase();
    if (Object.prototype.hasOwnProperty.call(container, low)) return container[low];
  }
  return null;
}

function isGrassOrFoliageCardSurface(surface, mat, materialKey, manifestEntry) {
  const keyLow = String(materialKey || '').toLowerCase();
  const kindLow = String(mat.shaderKind || mat.shader_kind || surface.shaderKind || surface.shader_kind || surface.shader_role || mat.shader_role || '').toLowerCase();
  const tagLow = String(surface.tag || '').toLowerCase();
  const nameLow = String(surface.name || '').toLowerCase();
  const pathLow = String(surface.node_path || '').toLowerCase();
  const layer = Number.isFinite(surface.layer) ? Number(surface.layer) : null;

  if (manifestEntry?.kind === 'foliage_card' || manifestEntry?.isFoliageCard) return true;
  if (kindLow === 'foliage_card' || kindLow === 'grass_card' || kindLow === 'seed_flora_sprig_wind') return true;
  if (tagLow === 'foliage_card' || tagLow === 'grass_card') return true;
  if (/(grass_card|foliage_card|wildflower_card|blade_card|leaf_sprig|foliage_grass|grass_tuft)/.test(keyLow)) return true;
  if (layer === 3 && /(grass|wildflower|clover|fern_clump|sward|reed_bed|tuft|foliage)/.test(nameLow + ' ' + pathLow)) return true;
  if (/_grass$/i.test(nameLow) && (layer === 3 || pathLow.includes('habitat') || nameLow.startsWith('hab_'))) return true;
  return false;
}

function inferBladeMaskMode(surface, materialKey, manifestEntry) {
  if (manifestEntry?.bladeMaskMode) return manifestEntry.bladeMaskMode;
  const text = `${materialKey || ''} ${surface.name || ''} ${surface.tag || ''} ${surface.node_path || ''}`.toLowerCase();
  if (text.includes('wildflower') || text.includes('clover') || text.includes('flower') || text.includes('bloom')) {
    return 'wildflower_blade_32x32';
  }
  if (text.includes('leaf_sprig') || text.includes('canopy_sprig') || text.includes('canopy_card')) {
    return 'voxel_leaf_sprig';
  }
  return 'grass_blade_32x32';
}

function isWaterLikeSurface(surface, mat, materialKey, manifestEntry) {
  if (manifestEntry?.kind === 'water' || manifestEntry?.kind === 'waterfall' || manifestEntry?.isWater) return true;
  const keyLow = String(materialKey || '').toLowerCase();
  const kindLow = String(mat.shaderKind || mat.shader_kind || surface.shaderKind || surface.shader_kind || surface.shader_role || mat.shader_role || '').toLowerCase();
  const tagLow = String(surface.tag || '').toLowerCase();
  const catLow = String(surface.category || '').toLowerCase();
  if (kindLow === 'water' || kindLow === 'waterfall' || kindLow === 'seed_water_surface' || kindLow === 'seed_waterfall_volume' || kindLow === 'river_surface') return true;
  if (tagLow === 'water' || tagLow === 'waterfall') return true;
  if (catLow === 'water') return true;
  if (surface.water_domain || surface.waterDomain || mat.water_domain || mat.waterDomain) return true;
  if (keyLow && (keyLow.startsWith('water_') || keyLow.endsWith('_water') || keyLow === 'waterfall' || Boolean(WATER_KEY_ALIASES[keyLow]))) return true;
  return false;
}

function inferLegacyWaterProfileKey(surface) {
  const text = `${surface.name || ''} ${surface.node_path || ''} ${surface.tag || ''}`.toLowerCase();
  if (text.includes('waterfall')) return 'water_waterfall';
  if (text.includes('outersea') || text.includes('outer_sea') || text.includes('ocean') || text.includes('horizonwater') || text.includes('horizon_water')) {
    return 'water_ocean';
  }
  if (text.includes('harbor') || text.includes('harbour') || text.includes('baywater') || text.includes('bay_water')) {
    return 'water_harbor';
  }
  if (text.includes('flume') || text.includes('millrace') || text.includes('mill_race') || text.includes('sluice')) {
    return 'water_flume';
  }
  if (text.includes('canal') || text.includes('quay_channel')) {
    return 'water_canal';
  }
  if (text.includes('river') || text.includes('stream') || text.includes('brook') || text.includes('creek')) {
    return 'water_river';
  }
  if (text.includes('trough') || text.includes('basin') || text.includes('cistern') || text.includes('fountain')) {
    return 'water_trough';
  }
  if (text.includes('bucket')) {
    return 'water_bucket';
  }
  return null;
}

function cloneWaterParams(baseParams, overrides = null) {
  const src = baseParams || WATER_DOMAIN_PROFILES.water_harbor.params;
  const ov = overrides || {};
  return {
    f0: Number.isFinite(ov.f0) ? Number(ov.f0) : src.f0,
    absorptionRgb: Array.isArray(ov.absorptionRgb || ov.absorption_rgb)
      ? (ov.absorptionRgb || ov.absorption_rgb).slice(0, 3).map(Number)
      : [...src.absorptionRgb],
    shallowSrgb: Array.isArray(ov.shallowSrgb || ov.shallow_srgb || ov.shallow_color)
      ? (ov.shallowSrgb || ov.shallow_srgb || ov.shallow_color).slice(0, 3).map(Number)
      : [...src.shallowSrgb],
    deepSrgb: Array.isArray(ov.deepSrgb || ov.deep_srgb || ov.deep_color)
      ? (ov.deepSrgb || ov.deep_srgb || ov.deep_color).slice(0, 3).map(Number)
      : [...src.deepSrgb],
    foamDepthM: Number.isFinite(ov.foamDepthM ?? ov.foam_depth_m) ? Number(ov.foamDepthM ?? ov.foam_depth_m) : src.foamDepthM,
    waveAmplitude: Number.isFinite(ov.waveAmplitude ?? ov.wave_amplitude) ? Number(ov.waveAmplitude ?? ov.wave_amplitude) : src.waveAmplitude,
    waveFrequency: Number.isFinite(ov.waveFrequency ?? ov.wave_frequency) ? Number(ov.waveFrequency ?? ov.wave_frequency) : src.waveFrequency,
    flowSpeed: Array.isArray(ov.flowSpeed || ov.flow_speed)
      ? (ov.flowSpeed || ov.flow_speed).slice(0, 2).map(Number)
      : [...src.flowSpeed],
    aerationBoost: Number.isFinite(ov.aerationBoost ?? ov.aeration_boost) ? Number(ov.aerationBoost ?? ov.aeration_boost) : src.aerationBoost,
    opacityBase: Number.isFinite(ov.opacityBase ?? ov.opacity_base) ? Number(ov.opacityBase ?? ov.opacity_base) : src.opacityBase,
    roughness: Number.isFinite(ov.roughness) ? Number(ov.roughness) : src.roughness,
    planarReflectionEnabled: (ov.planarReflectionEnabled ?? ov.planar_reflection_enabled) !== undefined
      ? Boolean(ov.planarReflectionEnabled ?? ov.planar_reflection_enabled)
      : Boolean(src.planarReflectionEnabled),
    planarWaterY: (ov.planarWaterY ?? ov.planar_water_y) !== undefined
      ? (ov.planarWaterY ?? ov.planar_water_y)
      : src.planarWaterY,
  };
}

function makeErrorResolution({ code, message, materialKey, surfaceName, warnings = [], strict = false }) {
  const errObj = {
    code,
    severity: 'error',
    message,
    materialKey: materialKey ?? null,
    surfaceName,
  };
  const allWarnings = [...warnings, errObj];
  const result = {
    ok: false,
    status: 'error',
    materialKey: materialKey ?? null,
    kind: 'missing_material_error',
    domain: 'error',
    alphaMode: 'opaque',
    alphaTest: 0,
    transparent: false,
    depthWrite: true,
    doubleSided: true,
    castShadow: false,
    receiveShadow: true,
    isWater: false,
    isFoliageCard: false,
    bladeMaskMode: null,
    params: {
      color: [1.0, 0.0, 0.85, 1.0],
      roughness: 0.9,
      metalness: 0.0,
      emission: [0.35, 0.0, 0.28],
    },
    error: errObj,
    warnings: allWarnings,
  };
  if (strict) {
    throw new ProofMaterialError(result);
  }
  return result;
}

// ============================================================================
// 3. Authoritative Material Resolver: resolveProofMaterial(surface, manifest)
// ============================================================================

/**
 * Resolves a snapshot surface into an explicit WebGL2 diagnostic material descriptor.
 *
 * Guarantees (WP-070-F):
 *  1. Grass/foliage blade cards ALWAYS recover alpha-scissor (`alphaTest > 0`,
 *     `transparent === false`, `DoubleSide`) and honor `cast_shadow === false`
 *     (with safe legacy fallback so zero opaque shadow-casting rectangles render).
 *  2. Water meshes NEVER collapse onto one generic water material; distinct
 *     `material_key` / `water_domain` metadata resolve to distinct domain profiles.
 *  3. Missing required material keys or unknown `material_key` values produce an
 *     explicit structured error/warning (`ok: false`, `error.code`) instead of
 *     silently falling back to generic stone or harbor water.
 */
export function resolveProofMaterial(surface, manifest = {}) {
  const mf = (manifest && typeof manifest === 'object') ? manifest : {};
  const strict = Boolean(mf.strict || mf.throwOnMissingMaterial);
  const schemaStr = String(mf.schema || mf.schema_version || '').toLowerCase();
  const requireMaterialKeys = Boolean(
    mf.requireMaterialKeys
    || mf.require_material_keys
    || surface?.require_material_key
    || surface?.requireMaterialKey
    || /^seed_v0?7/.test(schemaStr)
    || Number(mf.schema_version) >= 7
  );

  if (!surface || typeof surface !== 'object') {
    return makeErrorResolution({
      code: 'MISSING_SURFACE_MATERIAL',
      message: 'Surface descriptor is null or missing; cannot resolve proof material.',
      materialKey: null,
      surfaceName: 'unknown_surface',
      strict,
    });
  }

  const mat = (surface.mat && typeof surface.mat === 'object') ? surface.mat : {};
  const surfaceName = String(surface.name || surface.node_path || surface.geometry_instance_id || 'unnamed_surface');
  const rawMaterialKey = surface.material_key ?? surface.materialKey ?? mat.material_key ?? mat.materialKey ?? null;
  const materialKey = (rawMaterialKey != null && String(rawMaterialKey).trim() !== '')
    ? String(rawMaterialKey).trim()
    : null;
  const warnings = [];

  // Look up explicit manifest entry first if materialKey is present
  const manifestMat = materialKey
    ? (lookupMapOrObject(mf.materials, materialKey) || lookupMapOrObject(mf.water_domains || mf.waterDomains, materialKey))
    : null;

  // Check if materialKey exists in built-in registry (exact or water alias)
  const keyLow = materialKey ? materialKey.toLowerCase() : '';
  const aliasedWaterKey = keyLow ? (WATER_KEY_ALIASES[keyLow] || null) : null;
  const builtinMat = materialKey
    ? (BUILTIN_PROOF_MATERIALS[materialKey] || BUILTIN_PROOF_MATERIALS[keyLow] || (aliasedWaterKey ? WATER_DOMAIN_PROFILES[aliasedWaterKey] : null))
    : null;

  // Fail loudly on unknown explicit material_key instead of silent collapse!
  if (materialKey && !manifestMat && !builtinMat) {
    return makeErrorResolution({
      code: 'UNKNOWN_MATERIAL_KEY',
      message: `Surface "${surfaceName}" references unknown material_key "${materialKey}" not found in manifest or built-in proof registry.`,
      materialKey,
      surfaceName,
      strict,
    });
  }

  const effectiveDef = manifestMat || builtinMat || null;

  // Enforce required material_key when v0.7 strict manifest demands it
  if (!materialKey && requireMaterialKeys) {
    return makeErrorResolution({
      code: 'MISSING_REQUIRED_MATERIAL_KEY',
      message: `Surface "${surfaceName}" is missing required material_key under v0.7 snapshot contract.`,
      materialKey: null,
      surfaceName,
      strict,
    });
  }

  // Reject completely empty surface with neither material_key nor legacy material/category signals
  const hasAnyLegacyHint = Boolean(
    materialKey
    || surface.mat
    || surface.shaderKind
    || surface.shader_kind
    || surface.shader_role
    || surface.category
    || surface.tag
    || surface.water_domain
    || surface.waterDomain
    || surface.alpha_mode
    || surface.alphaMode
  );
  if (!hasAnyLegacyHint) {
    return makeErrorResolution({
      code: 'MISSING_SURFACE_MATERIAL',
      message: `Surface "${surfaceName}" has no material_key and no legacy material metadata.`,
      materialKey: null,
      surfaceName,
      strict,
    });
  }

  const rawCast = surface.cast_shadow ?? surface.castShadow ?? mat.cast_shadow ?? mat.castShadow ?? effectiveDef?.cast_shadow ?? effectiveDef?.castShadow;
  const rawReceive = surface.receive_shadow ?? surface.receiveShadow ?? mat.receive_shadow ?? mat.receiveShadow ?? effectiveDef?.receive_shadow ?? effectiveDef?.receiveShadow;
  const rawAlphaMode = surface.alpha_mode ?? surface.alphaMode ?? mat.alpha_mode ?? mat.alphaMode ?? effectiveDef?.alpha_mode ?? effectiveDef?.alphaMode;
  const rawAlphaCutoff = surface.alpha_cutoff ?? surface.alphaCutoff ?? surface.alpha_scissor ?? surface.alphaScissor
    ?? mat.alpha_cutoff ?? mat.alphaCutoff ?? mat.alpha_scissor ?? mat.alphaScissor
    ?? effectiveDef?.alpha_cutoff ?? effectiveDef?.alphaCutoff
    ?? (effectiveDef?.alphaTest > 0 ? effectiveDef.alphaTest : null);
  const rawDoubleSided = surface.double_sided ?? surface.doubleSided ?? mat.double_sided ?? mat.doubleSided ?? effectiveDef?.double_sided ?? effectiveDef?.doubleSided;

  const explicitAlphaMode = normalizeAlphaMode(rawAlphaMode);
  const explicitCutoff = (rawAlphaCutoff !== undefined && rawAlphaCutoff !== null && Number.isFinite(Number(rawAlphaCutoff)) && Number(rawAlphaCutoff) > 0)
    ? Math.max(0.01, Math.min(0.99, Number(rawAlphaCutoff)))
    : null;

  // --------------------------------------------------------------------------
  // A. Foliage / Grass Blade Cards (Alpha-Scissor + Honest Shadow Toggle)
  // --------------------------------------------------------------------------
  if (isGrassOrFoliageCardSurface(surface, mat, materialKey, effectiveDef)) {
    const bladeMaskMode = inferBladeMaskMode(surface, materialKey, effectiveDef);
    const isGroundGrass = bladeMaskMode === 'grass_blade_32x32' || bladeMaskMode === 'wildflower_blade_32x32';

    let alphaMode = explicitAlphaMode;
    let alphaTest = explicitCutoff;
    if (!alphaMode || alphaMode === 'opaque') {
      if (alphaMode === 'opaque') {
        warnings.push({
          code: 'GRASS_CARD_OPAQUE_OVERRIDDEN',
          severity: 'warning',
          message: `Foliage card "${surfaceName}" declared opaque alpha_mode; forcing alpha-scissor to prevent black rectangles.`,
          surfaceName,
          materialKey,
        });
      } else {
        warnings.push({
          code: 'LEGACY_GRASS_ALPHA_SCISSOR_FALLBACK',
          severity: 'warning',
          message: `Legacy foliage card "${surfaceName}" lacked explicit alpha_mode; applying safe alpha-scissor cutout fallback.`,
          surfaceName,
          materialKey,
        });
      }
      alphaMode = 'scissor';
    }
    if (alphaMode === 'scissor' && alphaTest === null) {
      alphaTest = effectiveDef?.alphaTest ?? (isGroundGrass ? 0.42 : 0.48);
    }

    // Honor explicit cast_shadow; on legacy ground grass cards without cast_shadow, default FALSE (matching Godot!)
    const castInfo = normalizeCastShadowFlag(rawCast, !isGroundGrass);
    if (!castInfo.explicit && isGroundGrass) {
      warnings.push({
        code: 'LEGACY_GRASS_CAST_SHADOW_DISABLED',
        severity: 'warning',
        message: `Legacy grass card "${surfaceName}" lacked explicit cast_shadow; defaulting castShadow=false to match Godot SeedHabitatRenderer.`,
        surfaceName,
        materialKey,
      });
    }
    const recvInfo = normalizeReceiveShadowFlag(rawReceive, true);
    const doubleSided = rawDoubleSided !== undefined ? Boolean(rawDoubleSided) : true;
    const resolvedKey = materialKey || (bladeMaskMode === 'wildflower_blade_32x32'
      ? 'foliage_wildflower_card'
      : (bladeMaskMode === 'voxel_leaf_sprig' ? 'foliage_leaf_sprig' : 'foliage_grass_card'));

    return {
      ok: true,
      status: warnings.length > 0 ? 'legacy_fallback' : 'resolved',
      materialKey: resolvedKey,
      kind: 'foliage_card',
      domain: effectiveDef?.domain || (bladeMaskMode === 'wildflower_blade_32x32' ? 'wildflower_card' : (bladeMaskMode === 'voxel_leaf_sprig' ? 'leaf_sprig' : 'grass_card')),
      alphaMode,
      alphaTest: alphaMode === 'scissor' ? alphaTest : 0,
      transparent: alphaMode === 'blend',
      depthWrite: alphaMode !== 'blend',
      doubleSided,
      castShadow: castInfo.value,
      receiveShadow: recvInfo.value,
      isWater: false,
      isFoliageCard: true,
      bladeMaskMode,
      params: {
        color: Array.isArray(mat.color) ? mat.color.slice(0, 4).map(Number) : [1.0, 1.0, 1.0, 1.0],
        roughness: Number.isFinite(mat.roughness) ? Number(mat.roughness) : (effectiveDef?.params?.roughness ?? 0.84),
        metalness: Number.isFinite(mat.metalness) ? Number(mat.metalness) : 0.0,
        useVertexColors: Boolean(mat.use_vcol ?? surface.has_vcol ?? true),
        bladeMaskMode,
      },
      error: null,
      warnings,
    };
  }

  // --------------------------------------------------------------------------
  // B. Multi-Domain Water & Waterfall Surfaces (NEVER Collapse to 1 Material)
  // --------------------------------------------------------------------------
  if (isWaterLikeSurface(surface, mat, materialKey, effectiveDef)) {
    const rawDomain = surface.water_domain ?? surface.waterDomain ?? mat.water_domain ?? mat.waterDomain ?? effectiveDef?.domain ?? null;
    let domainProfile = null;
    let resolvedKey = materialKey;
    let isLegacyWater = false;

    if (manifestMat) {
      const baseKey = rawDomain ? (WATER_KEY_ALIASES[String(rawDomain).toLowerCase()] || 'water_harbor') : (aliasedWaterKey || 'water_harbor');
      const baseProf = WATER_DOMAIN_PROFILES[baseKey] || WATER_DOMAIN_PROFILES.water_harbor;
      domainProfile = {
        materialKey: resolvedKey,
        kind: (manifestMat.kind === 'waterfall' || manifestMat.isWaterfall || rawDomain === 'waterfall') ? 'waterfall' : 'water',
        domain: String(rawDomain || manifestMat.domain || baseProf.domain),
        isWaterfall: Boolean(manifestMat.kind === 'waterfall' || manifestMat.isWaterfall || rawDomain === 'waterfall'),
        receiveShadow: manifestMat.receiveShadow ?? manifestMat.receive_shadow ?? !Boolean(manifestMat.isWaterfall),
        castShadow: manifestMat.castShadow ?? manifestMat.cast_shadow ?? false,
        doubleSided: manifestMat.doubleSided ?? manifestMat.double_sided ?? true,
        params: cloneWaterParams(baseProf.params, manifestMat.params || manifestMat),
      };
    } else if (aliasedWaterKey && WATER_DOMAIN_PROFILES[aliasedWaterKey]) {
      const baseProf = WATER_DOMAIN_PROFILES[aliasedWaterKey];
      domainProfile = {
        ...baseProf,
        materialKey: resolvedKey || baseProf.materialKey,
        params: cloneWaterParams(baseProf.params, mat.water_params || surface.water_params || null),
      };
    } else if (rawDomain) {
      const dLow = String(rawDomain).trim().toLowerCase();
      const manifestByDomain = lookupMapOrObject(mf.water_domains || mf.waterDomains, dLow);
      const canonicalKey = WATER_KEY_ALIASES[dLow] || null;
      if (manifestByDomain) {
        const baseProf = WATER_DOMAIN_PROFILES[canonicalKey || 'water_harbor'];
        resolvedKey = resolvedKey || manifestByDomain.materialKey || `water_${dLow}`;
        domainProfile = {
          materialKey: resolvedKey,
          kind: manifestByDomain.isWaterfall ? 'waterfall' : 'water',
          domain: dLow,
          isWaterfall: Boolean(manifestByDomain.isWaterfall),
          receiveShadow: manifestByDomain.receiveShadow ?? !Boolean(manifestByDomain.isWaterfall),
          castShadow: false,
          doubleSided: true,
          params: cloneWaterParams(baseProf.params, manifestByDomain.params || manifestByDomain),
        };
      } else if (canonicalKey && WATER_DOMAIN_PROFILES[canonicalKey]) {
        const baseProf = WATER_DOMAIN_PROFILES[canonicalKey];
        resolvedKey = resolvedKey || baseProf.materialKey;
        domainProfile = {
          ...baseProf,
          materialKey: resolvedKey,
          params: cloneWaterParams(baseProf.params, mat.water_params || surface.water_params || null),
        };
      } else {
        return makeErrorResolution({
          code: 'UNKNOWN_WATER_DOMAIN',
          message: `Water surface "${surfaceName}" specified unknown water_domain "${rawDomain}".`,
          materialKey: resolvedKey,
          surfaceName,
          strict,
        });
      }
    } else {
      // Legacy snapshot water without material_key or water_domain: infer ONLY when unambiguous
      const inferredKey = inferLegacyWaterProfileKey(surface);
      if (!inferredKey || !WATER_DOMAIN_PROFILES[inferredKey]) {
        return makeErrorResolution({
          code: 'MISSING_WATER_MATERIAL_KEY',
          message: `Water surface "${surfaceName}" is missing material_key and water_domain; refusing to silently collapse onto a single default water material.`,
          materialKey: null,
          surfaceName,
          strict,
        });
      }
      isLegacyWater = true;
      const baseProf = WATER_DOMAIN_PROFILES[inferredKey];
      resolvedKey = baseProf.materialKey;
      domainProfile = {
        ...baseProf,
        params: cloneWaterParams(baseProf.params),
      };
      warnings.push({
        code: 'LEGACY_WATER_DOMAIN_INFERRED',
        severity: 'warning',
        message: `Legacy water surface "${surfaceName}" lacked material_key; inferred distinct domain "${baseProf.domain}" (${baseProf.materialKey}) from node identity.`,
        surfaceName,
        materialKey: resolvedKey,
      });
    }

    const castInfo = normalizeCastShadowFlag(rawCast, domainProfile.castShadow);
    const recvInfo = normalizeReceiveShadowFlag(rawReceive, domainProfile.receiveShadow);
    return {
      ok: true,
      status: isLegacyWater ? 'legacy_fallback' : 'resolved',
      materialKey: domainProfile.materialKey,
      kind: domainProfile.kind,
      domain: domainProfile.domain,
      alphaMode: explicitAlphaMode || 'blend',
      alphaTest: 0,
      transparent: true,
      depthWrite: false,
      doubleSided: rawDoubleSided !== undefined ? Boolean(rawDoubleSided) : domainProfile.doubleSided,
      castShadow: castInfo.value,
      receiveShadow: recvInfo.value,
      isWater: true,
      isFoliageCard: false,
      bladeMaskMode: null,
      params: domainProfile.params,
      error: null,
      warnings,
    };
  }

  // --------------------------------------------------------------------------
  // C. Terrain, Horizon, Cobble & Standard/Scissor Surfaces
  // --------------------------------------------------------------------------
  const shaderKind = String(effectiveDef?.kind || mat.shaderKind || mat.shader_kind || surface.shaderKind || surface.shader_kind || '').toLowerCase();
  const catLow = String(surface.category || '').toLowerCase();
  const nameLow = surfaceName.toLowerCase();

  if (shaderKind === 'terrain_v5' || shaderKind === 'terrain' || catLow === 'terrain') {
    const castInfo = normalizeCastShadowFlag(rawCast, true);
    const recvInfo = normalizeReceiveShadowFlag(rawReceive, true);
    return {
      ok: true,
      status: 'resolved',
      materialKey: materialKey || 'terrain_v5',
      kind: 'terrain_v5',
      domain: 'terrain',
      alphaMode: 'opaque',
      alphaTest: 0,
      transparent: false,
      depthWrite: true,
      doubleSided: rawDoubleSided !== undefined ? Boolean(rawDoubleSided) : false,
      castShadow: castInfo.value,
      receiveShadow: recvInfo.value,
      isWater: false,
      isFoliageCard: false,
      bladeMaskMode: null,
      params: { hasSemanticChannels: Boolean(surface.has_semantic_channels) },
      error: null,
      warnings,
    };
  }

  if (shaderKind === 'horizon_v5' || catLow === 'horizon') {
    const castInfo = normalizeCastShadowFlag(rawCast, true);
    const recvInfo = normalizeReceiveShadowFlag(rawReceive, true);
    return {
      ok: true,
      status: 'resolved',
      materialKey: materialKey || 'horizon_v5',
      kind: 'horizon_v5',
      domain: 'horizon',
      alphaMode: 'opaque',
      alphaTest: 0,
      transparent: false,
      depthWrite: true,
      doubleSided: rawDoubleSided !== undefined ? Boolean(rawDoubleSided) : false,
      castShadow: castInfo.value,
      receiveShadow: recvInfo.value,
      isWater: false,
      isFoliageCard: false,
      bladeMaskMode: null,
      params: {},
      error: null,
      warnings,
    };
  }

  if (shaderKind === 'cobble') {
    const matId = Number.isFinite(mat.matId) ? Number(mat.matId) : (effectiveDef?.params?.matId ?? ((nameLow.includes('street') || nameLow.includes('stair')) ? 2 : 3));
    const isStreet = matId === 2 || nameLow.includes('street') || nameLow.includes('stair');
    const castInfo = normalizeCastShadowFlag(rawCast, true);
    const recvInfo = normalizeReceiveShadowFlag(rawReceive, true);
    return {
      ok: true,
      status: 'resolved',
      materialKey: materialKey || (isStreet ? 'cobble_street' : 'cobble_wall'),
      kind: 'cobble',
      domain: isStreet ? 'masonry_street' : 'masonry_wall',
      alphaMode: 'opaque',
      alphaTest: 0,
      transparent: false,
      depthWrite: true,
      doubleSided: rawDoubleSided !== undefined ? Boolean(rawDoubleSided) : false,
      castShadow: castInfo.value,
      receiveShadow: recvInfo.value,
      isWater: false,
      isFoliageCard: false,
      bladeMaskMode: null,
      params: { matId, role: Number.isFinite(mat.role) ? Number(mat.role) : (isStreet ? 0.25 : 0.0) },
      error: null,
      warnings,
    };
  }

  // Standard / Custom manifest PBR surface (honors alpha_mode === 'scissor', blend, cast_shadow, receive_shadow)
  const color = Array.isArray(mat.color)
    ? mat.color.slice(0, 4).map(Number)
    : (Array.isArray(effectiveDef?.color || effectiveDef?.params?.color)
      ? (effectiveDef.color || effectiveDef.params.color).slice(0, 4).map(Number)
      : [0.64, 0.62, 0.58, 1.0]);
  const emission = Array.isArray(mat.emission)
    ? mat.emission.slice(0, 3).map(Number)
    : (Array.isArray(effectiveDef?.emission || effectiveDef?.params?.emission)
      ? (effectiveDef.emission || effectiveDef.params.emission).slice(0, 3).map(Number)
      : [0, 0, 0]);
  const hasEm = (emission[0] + emission[1] + emission[2]) > 0.08;

  let alphaMode = explicitAlphaMode;
  if (!alphaMode) {
    alphaMode = mat.translucent ? 'blend' : 'opaque';
  }
  const isScissor = alphaMode === 'scissor';
  const isBlend = alphaMode === 'blend';
  const alphaTest = isScissor ? (explicitCutoff ?? 0.5) : 0;
  const castDefault = !isBlend && !hasEm;
  const recvDefault = !isBlend;
  const castInfo = normalizeCastShadowFlag(rawCast, castDefault);
  const recvInfo = normalizeReceiveShadowFlag(rawReceive, recvDefault);
  const doubleSided = rawDoubleSided !== undefined ? Boolean(rawDoubleSided) : isScissor;

  return {
    ok: true,
    status: 'resolved',
    materialKey: materialKey || 'standard_pbr',
    kind: 'standard',
    domain: effectiveDef?.domain || catLow || 'standard',
    alphaMode,
    alphaTest,
    transparent: isBlend,
    depthWrite: !isBlend,
    doubleSided,
    castShadow: castInfo.value,
    receiveShadow: recvInfo.value,
    isWater: false,
    isFoliageCard: false,
    bladeMaskMode: null,
    params: {
      color,
      emission,
      hasEmission: hasEm,
      roughness: Number.isFinite(mat.roughness) ? Number(mat.roughness) : (effectiveDef?.params?.roughness ?? (hasEm ? 0.35 : 0.80)),
      metalness: Number.isFinite(mat.metalness) ? Number(mat.metalness) : (effectiveDef?.params?.metalness ?? 0.04),
      opacity: isBlend ? (Number.isFinite(mat.alpha) ? Number(mat.alpha) : 0.68) : 1.0,
      useVertexColors: Boolean((mat.use_vcol ?? true) && (surface.has_vcol ?? mat.use_vcol ?? false)),
    },
    error: null,
    warnings,
  };
}

// ============================================================================
// 4. Procedural Alpha-Scissor Grass Blade & Leaf Sprig Masks (1:1 Godot Match)
// ============================================================================

/**
 * Generates the exact 32x32 RGBA8 botanical grass-blade cutout texture matching
 * `godot/scripts/seed_habitat_renderer.gd::_build_grass_blade_texture()`.
 * Row y=0 corresponds to UV.y=0 (blade tips); row y=31 corresponds to UV.y=1 (base).
 */
export function buildGrassBladeAlphaTextureData(options = {}) {
  const width = Number.isInteger(options.width) && options.width > 0 ? options.width : 32;
  const height = Number.isInteger(options.height) && options.height > 0 ? options.height : 32;
  const isWildflower = Boolean(options.isWildflower);
  const data = new Uint8Array(width * height * 4);

  const sx = width / 32.0;
  const sy = height / 32.0;
  const blades = [
    { bx: 5.0 * sx, tx: 2.0 * sx, top: Math.round(8 * sy), wBase: 2.4 * sx },
    { bx: 10.0 * sx, tx: 8.0 * sx, top: Math.round(3 * sy), wBase: 2.5 * sx },
    { bx: 16.0 * sx, tx: 16.0 * sx, top: Math.round(2 * sy), wBase: 2.6 * sx },
    { bx: 21.0 * sx, tx: 24.0 * sx, top: Math.round(4 * sy), wBase: 2.5 * sx },
    { bx: 26.0 * sx, tx: 29.0 * sx, top: Math.round(8 * sy), wBase: 2.3 * sx },
  ];

  let opaquePixels = 0;
  let transparentPixels = 0;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = (y * width + x) * 4;
      let hit = false;
      for (const bl of blades) {
        if (y < bl.top) continue;
        const denom = Math.max(1, height - 1 - bl.top);
        const t = (height - 1 - y) / denom;
        const cx = bl.bx + (bl.tx - bl.bx) * (t * t * 0.65 + t * 0.35);
        const hw = Math.max(0.55 * sx, bl.wBase * (1.0 - t * 0.78));
        if (Math.abs(x + 0.5 - cx) <= hw) {
          const sh = 0.64 + (1.0 - 0.64) * t;
          let r = Math.min(1.0, sh * 0.88);
          let g = Math.min(1.0, sh * 1.04);
          let b = Math.min(1.0, sh * 0.78);
          if (isWildflower && t > 0.78) {
            r = Math.min(1.0, 0.98);
            g = Math.min(1.0, 0.92);
            b = Math.min(1.0, 0.68);
          }
          data[idx + 0] = Math.round(r * 255);
          data[idx + 1] = Math.round(g * 255);
          data[idx + 2] = Math.round(b * 255);
          data[idx + 3] = 255;
          hit = true;
          break;
        }
      }
      if (hit) opaquePixels += 1;
      else transparentPixels += 1;
    }
  }

  return {
    width,
    height,
    data,
    opaquePixels,
    transparentPixels,
    coverageRatio: opaquePixels / (width * height),
  };
}

/**
 * Generates the 5-lobe voxel-art botanical leaf sprig alpha cutout matching
 * `godot/shaders/seed_flora_sprig_wind.gdshader::eval_voxel_leaf_sprig()`.
 */
export function buildVoxelLeafSprigAlphaTextureData(options = {}) {
  const size = Number.isInteger(options.size) && options.size > 0 ? options.size : 16;
  const fill = Number.isFinite(options.fill) ? Number(options.fill) : 1.08;
  const data = new Uint8Array(size * size * 4);
  let opaquePixels = 0;
  let transparentPixels = 0;

  const smoothstep = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / Math.max(e1 - e0, 1e-6)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const u = (x + 0.5) / size;
      const v = (y + 0.5) / size;
      const px = (u * 2.0 - 1.0) / Math.max(fill, 0.5);
      const py = ((1.0 - v) * 2.0 - 1.0) / Math.max(fill, 0.5);

      const stem = (Math.abs(px) <= 0.11 && py >= -0.98 && py <= 0.72) ? 1.0 : 0.0;
      const dTop = Math.hypot(px / 0.42, (py - 0.42) / 0.56);
      const dUl = Math.hypot((px + 0.46) / 0.46, (py - 0.16) / 0.36);
      const dUr = Math.hypot((px - 0.46) / 0.46, (py - 0.16) / 0.36);
      const dLl = Math.hypot((px + 0.42) / 0.44, (py + 0.34) / 0.34);
      const dLr = Math.hypot((px - 0.42) / 0.44, (py + 0.34) / 0.34);
      const dMin = Math.min(dTop, dUl, dUr, dLl, dLr);
      const lobes = 1.0 - smoothstep(0.82, 1.02, dMin);
      const alpha = Math.max(stem, lobes);

      if (alpha >= 0.48) {
        const tipT = Math.max(0, Math.min(1, 1.0 - v));
        const r = Math.min(1.0, 0.62 + 0.32 * tipT);
        const g = Math.min(1.0, 0.78 + 0.22 * tipT);
        const b = Math.min(1.0, 0.54 + 0.24 * tipT);
        data[idx + 0] = Math.round(r * 255);
        data[idx + 1] = Math.round(g * 255);
        data[idx + 2] = Math.round(b * 255);
        data[idx + 3] = Math.round(Math.min(1.0, alpha) * 255);
        opaquePixels += 1;
      } else {
        transparentPixels += 1;
      }
    }
  }

  return {
    width: size,
    height: size,
    data,
    opaquePixels,
    transparentPixels,
    coverageRatio: opaquePixels / (size * size),
  };
}

export function createGrassBladeDataTexture(THREE, options = {}) {
  const mask = buildGrassBladeAlphaTextureData(options);
  const tex = new THREE.DataTexture(mask.data, mask.width, mask.height, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.needsUpdate = true;
  return tex;
}

export function createVoxelLeafSprigDataTexture(THREE, options = {}) {
  const mask = buildVoxelLeafSprigAlphaTextureData(options);
  const tex = new THREE.DataTexture(mask.data, mask.width, mask.height, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 5. Unsupported Features & Fidelity Warnings: collectFidelityWarnings(snapshot)
// ============================================================================

function vecAngleDegLocal(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length < 3 || b.length < 3) return 0;
  const la = Math.hypot(a[0], a[1], a[2]);
  const lb = Math.hypot(b[0], b[1], b[2]);
  if (la <= 1e-8 || lb <= 1e-8) return 0;
  const dot = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (la * lb);
  return (Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI;
}

function getLightingObjectFromSnapshot(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return null;
  return snapshot.effective_lighting
    || snapshot.lighting_frame
    || snapshot.lighting
    || snapshot.capture_provenance?.lighting_frame
    || snapshot.lighting_and_atmosphere
    || null;
}

export function extractUnsupportedFeatures(snapshot = {}) {
  const snap = (snapshot && typeof snapshot === 'object') ? snapshot : {};
  const byFeature = new Map();

  const addFeature = (entry) => {
    if (!entry) return;
    if (typeof entry === 'string') {
      const key = entry.trim();
      if (!key) return;
      const known = FORWARD_PLUS_UNSUPPORTED_FEATURES[key] || null;
      if (!byFeature.has(key)) {
        byFeature.set(key, known ? { ...known } : {
          feature: key,
          godot_feature: key,
          proxy_status: 'unsupported_in_webgl2_diagnostic',
          detail: `Snapshot reported unsupported Forward+ feature "${key}".`,
        });
      }
      return;
    }
    if (typeof entry === 'object') {
      const key = String(entry.feature || entry.effect_id || entry.id || entry.name || '').trim();
      if (!key) return;
      if (!byFeature.has(key)) {
        byFeature.set(key, {
          feature: key,
          godot_feature: String(entry.godot_feature || entry.feature || key),
          proxy_status: String(entry.proxy_status || entry.status || 'unsupported_in_webgl2_diagnostic'),
          detail: String(entry.detail || entry.reason || entry.message || `Forward+ feature "${key}" is not natively replicated in WebGL2.`),
        });
      }
    }
  };

  // 1. Explicit WP-070-E `unsupported_features` & v0.6 `unsupported_effects`
  if (Array.isArray(snap.unsupported_features)) {
    for (const item of snap.unsupported_features) addFeature(item);
  }
  if (Array.isArray(snap.unsupported_effects)) {
    for (const item of snap.unsupported_effects) addFeature(item);
  }

  // 2. Active Forward+ features detected in lighting metadata
  const light = getLightingObjectFromSnapshot(snap);
  if (light && typeof light === 'object') {
    const gi = light.gi || {};
    const fog = light.fog || {};
    const shadows = light.shadows || {};
    if (light.sdfgi_enabled === true || gi.sdfgi_enabled === true) {
      addFeature(FORWARD_PLUS_UNSUPPORTED_FEATURES.sdfgi);
    }
    if (light.ssil_enabled === true || gi.ssil_enabled === true) {
      addFeature(FORWARD_PLUS_UNSUPPORTED_FEATURES.ssil);
    }
    if (light.volumetric_fog_enabled === true || fog.volumetric_enabled === true || fog.volumetric_fog_enabled === true) {
      addFeature(FORWARD_PLUS_UNSUPPORTED_FEATURES.volumetric_fog_froxels);
    }
    if (light.ssr_enabled === true || gi.ssr_enabled === true) {
      addFeature(FORWARD_PLUS_UNSUPPORTED_FEATURES.screen_space_reflections);
    }
    if (light.glow_enabled === true) {
      addFeature(FORWARD_PLUS_UNSUPPORTED_FEATURES.forward_plus_hdr_bloom);
    }
    if (
      Number(light.sun_shadow_mode) === 2
      || Number(light.directional_shadow_splits ?? shadows.cascades ?? 0) >= 4
    ) {
      addFeature(FORWARD_PLUS_UNSUPPORTED_FEATURES.godot_4split_pssm_shadows);
    }
  }

  return [...byFeature.values()];
}

/**
 * Audits a snapshot (v0.7 or legacy v0.5/v0.6) and returns structured fidelity warnings.
 * Always declares non-equivalence to Godot Forward+, flags unsupported Forward+ features,
 * legacy snapshot fallbacks, sun-direction mismatches, low refined terrain coverage, and
 * surface material resolution warnings/errors.
 */
export function collectFidelityWarnings(snapshot = {}, options = {}) {
  const snap = (snapshot && typeof snapshot === 'object') ? snapshot : {};
  const manifest = options.manifest || snap.material_manifest || {};
  const mode = options.mode || 'diagnostic';
  const warnings = [];
  const seenKeys = new Set();

  const pushUnique = (w) => {
    const dedup = `${w.code}|${w.feature || ''}|${w.details?.surfaceName || ''}|${w.details?.materialKey || ''}`;
    if (seenKeys.has(dedup)) return;
    seenKeys.add(dedup);
    warnings.push(w);
  };

  // 1. Always surface honest non-equivalence to native Godot Forward+
  pushUnique({
    code: 'BACKEND_NOT_FORWARD_PLUS',
    category: 'backend',
    severity: 'warning',
    feature: 'native_godot_forward_plus',
    message: `Backend is "${PROOF_BACKEND_LABEL}" (L2 diagnostic proxy), NOT native Godot Forward+; cannot certify native GPU GI, reflections, volumetric fog, or framerate.`,
    details: {
      backend: PROOF_BACKEND_LABEL,
      is_native_godot_forward_plus: false,
      forward_plus_equivalent: false,
    },
  });

  // 2. Art preview override warning
  if (mode === 'art_preview') {
    pushUnique({
      code: 'ART_PREVIEW_MODE_ACTIVE',
      category: 'lighting',
      severity: 'warning',
      feature: 'art_preview_override',
      message: 'Lighting mode is "art_preview" (fixed golden-hour override); output does NOT represent snapshot effective_lighting.',
      details: { mode },
    });
  }

  // 3. Unsupported Forward+ features (explicit + inferred from active lighting flags)
  const unsupported = extractUnsupportedFeatures(snap);
  for (const uf of unsupported) {
    pushUnique({
      code: 'UNSUPPORTED_FORWARD_PLUS_FEATURE',
      category: 'unsupported_feature',
      severity: 'warning',
      feature: uf.feature,
      message: `Unsupported Forward+ feature "${uf.feature}" (${uf.godot_feature}): ${uf.detail}`,
      details: uf,
    });
  }

  // 4. Legacy snapshot schema / missing v0.7 fields
  const schema = String(snap.schema || '');
  const isV07Schema = /^seed_v0?7/i.test(schema) || Number(snap.schema_version) >= 7;
  if (!isV07Schema) {
    pushUnique({
      code: 'LEGACY_SNAPSHOT_SCHEMA',
      category: 'snapshot_schema',
      severity: 'warning',
      feature: 'v07_snapshot_schema',
      message: `Snapshot schema "${schema || 'missing'}" is pre-v0.7; legacy compatibility fallbacks may be active.`,
      details: { schema: schema || null },
    });
  }

  if (!snap.effective_lighting) {
    const hasLegacyLighting = Boolean(snap.lighting_frame || snap.lighting || snap.capture_provenance?.lighting_frame || snap.sun_dir);
    pushUnique({
      code: hasLegacyLighting ? 'LEGACY_SNAPSHOT_MISSING_EFFECTIVE_LIGHTING' : 'MISSING_SNAPSHOT_LIGHTING',
      category: 'lighting',
      severity: 'warning',
      feature: 'effective_lighting',
      message: hasLegacyLighting
        ? 'Snapshot lacks v0.7 effective_lighting; falling back to legacy lighting_frame / sun_dir metadata.'
        : 'Snapshot contains no effective_lighting or lighting_frame metadata; diagnostic fallback lighting will be used.',
      details: { has_legacy_lighting: hasLegacyLighting },
    });
  }

  if (!Array.isArray(snap.unsupported_features)) {
    pushUnique({
      code: 'LEGACY_SNAPSHOT_MISSING_UNSUPPORTED_FEATURES',
      category: 'snapshot_schema',
      severity: 'info',
      feature: 'unsupported_features',
      message: 'Snapshot did not include v0.7 unsupported_features array; inferred Forward+ gaps from lighting flags and unsupported_effects.',
      details: { has_legacy_unsupported_effects: Array.isArray(snap.unsupported_effects) },
    });
  }

  // 5. Cross-module sun direction consistency check (Astra §9.1 / §9.3)
  const light = getLightingObjectFromSnapshot(snap);
  const mainSunDir = light?.sun_dir || light?.sun?.dir || snap.sun_dir || null;
  const aerial = snap.aerial_uniforms || light?.aerial_uniforms || light?.aerial || null;
  const aerialSunDir = aerial?.aerial_sun_dir || aerial?.sun_dir || null;
  if (Array.isArray(mainSunDir) && Array.isArray(aerialSunDir)) {
    const deltaDeg = vecAngleDegLocal(mainSunDir, aerialSunDir);
    if (deltaDeg > 0.1) {
      pushUnique({
        code: 'AERIAL_SUN_DIR_MISMATCH',
        category: 'lighting',
        severity: 'warning',
        feature: 'sun_direction_alignment',
        message: `Snapshot aerial_sun_dir diverges from main sun_dir by ${deltaDeg.toFixed(2)} deg (> 0.1 deg threshold); diagnostic replay uses main sun_dir.`,
        details: {
          angle_deg: Number(deltaDeg.toFixed(3)),
          main_sun_dir: mainSunDir,
          aerial_sun_dir: aerialSunDir,
        },
      });
    }
  }

  // 6. Terrain refinement readiness check (Astra §3.3 E)
  const refReady = snap.refinement_readiness || null;
  const reliefStats = snap.relief_streaming_stats || snap.capture_provenance?.active_terrain_lods || null;
  if (!refReady) {
    pushUnique({
      code: 'LEGACY_SNAPSHOT_MISSING_REFINEMENT_READINESS',
      category: 'terrain_streaming',
      severity: 'info',
      feature: 'refinement_readiness',
      message: 'Snapshot lacks v0.7 refinement_readiness metadata; cannot verify near-field terrain refinement completion.',
      details: null,
    });
  }
  const refinedCount = Number(
    refReady?.refined_tile_count
    ?? refReady?.refined_tiles
    ?? reliefStats?.refined_tile_count
    ?? reliefStats?.refined
    ?? -1
  );
  const totalTerrainTiles = Number(
    refReady?.total_tile_count
    ?? reliefStats?.total_tiles
    ?? reliefStats?.active_tiles
    ?? snap.mesh_counts?.terrain_chunks
    ?? 0
  );
  if (refinedCount >= 0 && totalTerrainTiles >= 20 && refinedCount <= 1) {
    pushUnique({
      code: 'LOW_REFINED_TERRAIN_COVERAGE',
      category: 'terrain_streaming',
      severity: 'warning',
      feature: 'terrain_refinement',
      message: `Snapshot has only ${refinedCount} refined terrain tile(s) out of ${totalTerrainTiles} total tiles; terrain silhouette may be coarse legacy LOD.`,
      details: { refined_tile_count: refinedCount, total_terrain_tiles: totalTerrainTiles },
    });
  }

  // 7. Scan surfaces (array_meshes, multimeshes, or direct surfaces[]) for legacy fallbacks & missing materials
  const surfaceGroups = [];
  if (Array.isArray(snap.array_meshes)) {
    for (const am of snap.array_meshes) {
      for (const s of (am.surfaces || [])) {
        surfaceGroups.push({ ...am, ...s, mat: s.mat || am.mat });
      }
    }
  }
  if (Array.isArray(snap.multimeshes)) {
    for (const mm of snap.multimeshes) {
      for (const s of (mm.surfaces || [])) {
        surfaceGroups.push({ ...mm, ...s, mat: s.mat || mm.mat });
      }
    }
  }
  if (Array.isArray(snap.surfaces)) {
    for (const s of snap.surfaces) {
      surfaceGroups.push(s);
    }
  }

  const legacyGrassCount = { count: 0 };
  const legacyWaterDomains = new Set();
  for (const surf of surfaceGroups) {
    const res = resolveProofMaterial(surf, { ...manifest, strict: false });
    if (!res.ok && res.error) {
      pushUnique({
        code: res.error.code,
        category: 'material',
        severity: 'error',
        feature: 'material_resolution',
        message: res.error.message,
        details: {
          surfaceName: res.error.surfaceName,
          materialKey: res.error.materialKey,
        },
      });
    } else {
      for (const w of res.warnings) {
        if (w.code === 'LEGACY_GRASS_ALPHA_SCISSOR_FALLBACK' || w.code === 'LEGACY_GRASS_CAST_SHADOW_DISABLED') {
          legacyGrassCount.count += 1;
        } else if (w.code === 'LEGACY_WATER_DOMAIN_INFERRED') {
          legacyWaterDomains.add(res.materialKey);
        } else {
          pushUnique({
            code: w.code,
            category: 'material',
            severity: w.severity || 'warning',
            feature: 'material_resolution',
            message: w.message,
            details: { surfaceName: w.surfaceName, materialKey: w.materialKey },
          });
        }
      }
    }
  }

  if (legacyGrassCount.count > 0) {
    pushUnique({
      code: 'LEGACY_GRASS_CARD_METADATA_FALLBACK',
      category: 'material',
      severity: 'warning',
      feature: 'grass_alpha_scissor',
      message: `Applied safe alpha-scissor and castShadow=false fallback to ${legacyGrassCount.count} legacy foliage card surface(s) lacking v0.7 alpha_mode/cast_shadow fields.`,
      details: { surface_count: legacyGrassCount.count },
    });
  }
  if (legacyWaterDomains.size > 0) {
    pushUnique({
      code: 'LEGACY_WATER_DOMAIN_FALLBACK',
      category: 'material',
      severity: 'warning',
      feature: 'water_domain_materials',
      message: `Inferred distinct water domain materials (${[...legacyWaterDomains].sort().join(', ')}) for legacy water surface(s) lacking explicit material_key.`,
      details: { inferred_material_keys: [...legacyWaterDomains].sort() },
    });
  }

  return warnings;
}

// ============================================================================
// 6. Same-Material Lit/Shadow Contrast & Crushed-Black Pixel Telemetry
// ============================================================================

function computePercentile(arr, q) {
  if (!arr || arr.length === 0) return 0;
  const sorted = arr.slice().sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * q)));
  return sorted[idx];
}

function decodeSemanticClassKeyFromRgb(r, g, b, semanticClasses) {
  let bestKey = 'prop';
  let bestDist = Infinity;
  for (let i = 0; i < semanticClasses.length; i += 1) {
    const sc = semanticClasses[i];
    const dr = r - sc.rgb[0];
    const dg = g - sc.rgb[1];
    const db = b - sc.rgb[2];
    const dist = dr * dr + dg * dg + db * db;
    if (dist === 0) return sc.key;
    if (dist < bestDist) {
      bestDist = dist;
      bestKey = sc.key;
    }
  }
  return bestKey;
}

/**
 * Pure-JS diagnostic pixel telemetry for:
 *  - Per-material (same-material) sunlit vs shadow linear luminance ratio
 *  - Non-sky dead-black / crushed-black pixel count, ratio, and percentage
 *  - Aggregate shadow, overexposure, SSAO, and luminance percentiles
 *
 * Unlike legacy v0.6 metrics, crushed-black pixels (`linLuma <= deadBlackLinearThreshold`)
 * are NEVER silently dropped from dark statistics!
 */
export function computeMaterialContrastTelemetry(buffers = {}, options = {}) {
  const beautyBuf = buffers.beautyBuf;
  const shadowBuf = buffers.shadowBuf;
  const linearLumaBuf = buffers.linearLumaBuf || buffers.linBuf;
  const materialIdBuf = buffers.materialIdBuf || buffers.semanticBuf || null;
  const albedoBuf = buffers.albedoBuf || null;

  const pixelCount = Number.isInteger(options.pixelCount)
    ? options.pixelCount
    : Math.floor((shadowBuf?.length || beautyBuf?.length || 0) / 4);

  const linearLumaScale = Number.isFinite(options.linearLumaScale) ? Number(options.linearLumaScale) : 4.0;
  const deadBlackLinearThreshold = Number.isFinite(options.deadBlackLinearThreshold) ? Number(options.deadBlackLinearThreshold) : 0.002;
  const deadBlackDisplayThreshold = Number.isFinite(options.deadBlackDisplayThreshold) ? Number(options.deadBlackDisplayThreshold) : 0.02;
  const pureBlackAlbedoThreshold = Number.isFinite(options.pureBlackAlbedoThreshold) ? Number(options.pureBlackAlbedoThreshold) : 0.015;
  const overexposedDisplayThreshold = Number.isFinite(options.overexposedDisplayThreshold) ? Number(options.overexposedDisplayThreshold) : 0.98;
  const minSamplesPerBucket = Number.isInteger(options.minSamplesPerBucket) ? options.minSamplesPerBucket : 4;
  const semanticClasses = options.semanticClasses || PROOF_SEMANTIC_CLASSES;
  const materialIdMap = options.materialIdMap || null;

  const isLinearFloat = linearLumaBuf instanceof Float32Array || (Array.isArray(linearLumaBuf) && linearLumaBuf.length === pixelCount);
  const isMaterialRgba = (materialIdBuf instanceof Uint8Array || materialIdBuf instanceof Uint8ClampedArray) && materialIdBuf.length === pixelCount * 4;
  const materialRgbCache = new Map();

  const resolvePixelMaterialKey = (pixIdx) => {
    if (!materialIdBuf) return 'all_non_sky';
    if (isMaterialRgba) {
      const o = pixIdx * 4;
      const r = materialIdBuf[o];
      const g = materialIdBuf[o + 1];
      const b = materialIdBuf[o + 2];
      const packed = (r << 16) | (g << 8) | b;
      let key = materialRgbCache.get(packed);
      if (key === undefined) {
        key = decodeSemanticClassKeyFromRgb(r, g, b, semanticClasses);
        materialRgbCache.set(packed, key);
      }
      return key;
    }
    const rawId = materialIdBuf[pixIdx];
    if (typeof rawId === 'string') return rawId;
    if (materialIdMap && Object.prototype.hasOwnProperty.call(materialIdMap, rawId)) {
      return String(materialIdMap[rawId]);
    }
    const sc = semanticClasses[Number(rawId)];
    return sc ? sc.key : `material_${rawId}`;
  };

  const nonSkyDisplayLumas = [];
  const nonSkyLinearLumas = [];
  const allLitLinear = [];
  const allShadowLinear = [];
  const allLitDisplay = [];
  const allShadowDisplay = [];
  const materialBuckets = new Map();

  let nonSkyCount = 0;
  let evaluableCrushedCount = 0;
  let crushedBlackCount = 0;
  let deadBlackLinearCount = 0;
  let deadBlackDisplayCount = 0;
  let pureBlackAlbedoExcludedCount = 0;
  let shadowedCount = 0;
  let sunFacingCount = 0;
  let castShadowBlockedCount = 0;
  let overexposedCount = 0;
  let ssaoSum = 0;

  for (let i = 0; i < pixelCount; i += 1) {
    const o = i * 4;
    const isGeom = shadowBuf ? (shadowBuf[o + 3] >= 128) : true;
    if (!isGeom) continue;
    nonSkyCount += 1;

    const csmVis = shadowBuf ? (shadowBuf[o] / 255.0) : 1.0;
    const sunNdl = shadowBuf ? (shadowBuf[o + 1] / 255.0) : 1.0;

    const sR = beautyBuf ? (beautyBuf[o] / 255.0) : 0;
    const sG = beautyBuf ? (beautyBuf[o + 1] / 255.0) : 0;
    const sB = beautyBuf ? (beautyBuf[o + 2] / 255.0) : 0;
    const dispLuma = 0.2126 * sR + 0.7152 * sG + 0.0722 * sB;
    nonSkyDisplayLumas.push(dispLuma);
    if (dispLuma >= overexposedDisplayThreshold) overexposedCount += 1;

    let linLuma = 0;
    let ssao = 1.0;
    if (linearLumaBuf) {
      if (isLinearFloat) {
        linLuma = Math.max(0, Number(linearLumaBuf[i]) || 0);
      } else {
        const linNorm = (linearLumaBuf[o] + linearLumaBuf[o + 1] / 256.0) / 255.0;
        linLuma = linNorm * linearLumaScale;
        ssao = linearLumaBuf[o + 2] / 255.0;
      }
    }
    nonSkyLinearLumas.push(linLuma);
    ssaoSum += ssao;

    // Exclude inherently pure-black albedo pixels ONLY when albedoBuf is explicitly provided
    let isPureBlackAlbedo = false;
    if (albedoBuf && albedoBuf.length >= o + 3) {
      const aR = albedoBuf[o] / 255.0;
      const aG = albedoBuf[o + 1] / 255.0;
      const aB = albedoBuf[o + 2] / 255.0;
      const albLuma = 0.2126 * aR + 0.7152 * aG + 0.0722 * aB;
      if (albLuma < pureBlackAlbedoThreshold) {
        isPureBlackAlbedo = true;
        pureBlackAlbedoExcludedCount += 1;
      }
    }

    const isDeadBlackLinear = linLuma <= deadBlackLinearThreshold;
    const isDeadBlackDisplay = dispLuma <= deadBlackDisplayThreshold;
    const isCrushedBlack = !isPureBlackAlbedo && (isDeadBlackLinear || isDeadBlackDisplay);

    if (!isPureBlackAlbedo) {
      evaluableCrushedCount += 1;
      if (isDeadBlackLinear) deadBlackLinearCount += 1;
      if (isDeadBlackDisplay) deadBlackDisplayCount += 1;
      if (isCrushedBlack) crushedBlackCount += 1;
    }

    if (sunNdl > 0.12) {
      sunFacingCount += 1;
      if (csmVis < 0.48) castShadowBlockedCount += 1;
    }

    const matKey = resolvePixelMaterialKey(i);
    let bucket = materialBuckets.get(matKey);
    if (!bucket) {
      bucket = {
        totalCount: 0,
        evaluableCount: 0,
        crushedBlackCount: 0,
        deadBlackLinearCount: 0,
        litLinear: [],
        shadowLinear: [],
        litDisplay: [],
        shadowDisplay: [],
      };
      materialBuckets.set(matKey, bucket);
    }
    bucket.totalCount += 1;
    if (!isPureBlackAlbedo) {
      bucket.evaluableCount += 1;
      if (isCrushedBlack) bucket.crushedBlackCount += 1;
      if (isDeadBlackLinear) bucket.deadBlackLinearCount += 1;
    }

    const directLit = csmVis * Math.min(1.0, sunNdl / 0.14);
    if (directLit < 0.28) {
      shadowedCount += 1;
      // HONEST v0.7 FIX: include ALL shadowed pixels (even crushed blacks!) in shadow stats
      bucket.shadowLinear.push(linLuma);
      bucket.shadowDisplay.push(dispLuma);
      allShadowLinear.push(linLuma);
      allShadowDisplay.push(dispLuma);
    } else if (csmVis > 0.78 && sunNdl > 0.22) {
      bucket.litLinear.push(linLuma);
      bucket.litDisplay.push(dispLuma);
      allLitLinear.push(linLuma);
      allLitDisplay.push(dispLuma);
    }
  }

  const materialsReport = {};
  let weightedRatioNum = 0;
  let weightedRatioDen = 0;
  let minMaterialRatio = Infinity;
  let maxMaterialRatio = -Infinity;
  let evaluatedMaterialCount = 0;

  for (const [matKey, b] of materialBuckets.entries()) {
    if (matKey === 'sky') continue;
    const hasContrastPair = b.litLinear.length >= minSamplesPerBucket && b.shadowLinear.length >= minSamplesPerBucket;
    const litP50 = computePercentile(b.litLinear, 0.50);
    const shdP50 = computePercentile(b.shadowLinear, 0.50);
    const litP75 = computePercentile(b.litLinear, 0.75);
    const shdP25 = computePercentile(b.shadowLinear, 0.25);
    const shdP5 = computePercentile(b.shadowLinear, 0.05);

    const ratioMedian = hasContrastPair ? (litP50 / Math.max(shdP50, 1e-4)) : null;
    const ratioP75P25 = hasContrastPair ? (litP75 / Math.max(shdP25, 1e-4)) : null;
    const matCrushedRatio = b.evaluableCount > 0 ? (b.crushedBlackCount / b.evaluableCount) : 0;

    if (hasContrastPair && ratioMedian !== null) {
      evaluatedMaterialCount += 1;
      const weight = Math.min(b.litLinear.length, b.shadowLinear.length);
      weightedRatioNum += ratioMedian * weight;
      weightedRatioDen += weight;
      if (ratioMedian < minMaterialRatio) minMaterialRatio = ratioMedian;
      if (ratioMedian > maxMaterialRatio) maxMaterialRatio = ratioMedian;
    }

    materialsReport[matKey] = {
      total_pixel_count: b.totalCount,
      lit_pixel_count: b.litLinear.length,
      shadow_pixel_count: b.shadowLinear.length,
      lit_luma_p50: Number(litP50.toFixed(5)),
      shadow_luma_p50: Number(shdP50.toFixed(5)),
      shadow_luma_p5: Number(shdP5.toFixed(5)),
      lit_to_shadow_linear_ratio: ratioMedian !== null ? Number(ratioMedian.toFixed(3)) : null,
      lit_p75_to_shadow_p25_ratio: ratioP75P25 !== null ? Number(ratioP75P25.toFixed(3)) : null,
      crushed_black_pixel_count: b.crushedBlackCount,
      crushed_black_ratio: Number(matCrushedRatio.toFixed(5)),
      crushed_black_pct: Number((matCrushedRatio * 100).toFixed(2)),
    };
  }

  const globalLitP75 = computePercentile(allLitLinear, 0.75);
  const globalShdP25 = computePercentile(allShadowLinear, 0.25);
  const globalLitDispP75 = computePercentile(allLitDisplay, 0.75);
  const globalShdDispP25 = computePercentile(allShadowDisplay, 0.25);

  const hasGlobalPair = allLitLinear.length >= minSamplesPerBucket && allShadowLinear.length >= minSamplesPerBucket;
  const globalLitToShadowLinear = hasGlobalPair ? (globalLitP75 / Math.max(globalShdP25, 1e-4)) : null;
  const globalLitToShadowDisplay = hasGlobalPair ? (globalLitDispP75 / Math.max(globalShdDispP25, 0.01)) : null;

  const crushedBlackRatio = evaluableCrushedCount > 0 ? (crushedBlackCount / evaluableCrushedCount) : 0;
  const deadBlackLinearRatio = evaluableCrushedCount > 0 ? (deadBlackLinearCount / evaluableCrushedCount) : 0;
  const deadBlackDisplayRatio = evaluableCrushedCount > 0 ? (deadBlackDisplayCount / evaluableCrushedCount) : 0;

  return {
    non_sky_pixel_count: nonSkyCount,
    non_sky_pixel_pct: Number(((nonSkyCount / Math.max(1, pixelCount)) * 100).toFixed(2)),
    shadow_pixel_pct: Number(((shadowedCount / Math.max(1, nonSkyCount)) * 100).toFixed(2)),
    cast_shadow_pixel_pct: Number(((castShadowBlockedCount / Math.max(1, sunFacingCount)) * 100).toFixed(2)),
    crushed_black_pixel_count: crushedBlackCount,
    crushed_black_ratio: Number(crushedBlackRatio.toFixed(5)),
    crushed_black_pct: Number((crushedBlackRatio * 100).toFixed(2)),
    dead_black_linear_pixel_count: deadBlackLinearCount,
    dead_black_linear_ratio: Number(deadBlackLinearRatio.toFixed(5)),
    dead_black_linear_pct: Number((deadBlackLinearRatio * 100).toFixed(2)),
    dead_black_display_pixel_count: deadBlackDisplayCount,
    dead_black_display_ratio: Number(deadBlackDisplayRatio.toFixed(5)),
    dead_black_display_pct: Number((deadBlackDisplayRatio * 100).toFixed(2)),
    pure_black_albedo_excluded_count: pureBlackAlbedoExcludedCount,
    same_material_contrast: {
      evaluated_material_count: evaluatedMaterialCount,
      weighted_lit_to_shadow_linear_ratio: weightedRatioDen > 0 ? Number((weightedRatioNum / weightedRatioDen).toFixed(3)) : null,
      min_material_ratio: evaluatedMaterialCount > 0 ? Number(minMaterialRatio.toFixed(3)) : null,
      max_material_ratio: evaluatedMaterialCount > 0 ? Number(maxMaterialRatio.toFixed(3)) : null,
      materials: materialsReport,
    },
    lit_to_shadow_ratio: globalLitToShadowLinear !== null ? Number(globalLitToShadowLinear.toFixed(2)) : null,
    lit_to_shadow_display_ratio: globalLitToShadowDisplay !== null ? Number(globalLitToShadowDisplay.toFixed(2)) : null,
    mean_ssao: Number((ssaoSum / Math.max(1, nonSkyCount)).toFixed(4)),
    p5_luma: Number(computePercentile(nonSkyDisplayLumas, 0.05).toFixed(4)),
    p50_luma: Number(computePercentile(nonSkyDisplayLumas, 0.50).toFixed(4)),
    p95_luma: Number(computePercentile(nonSkyDisplayLumas, 0.95).toFixed(4)),
    p5_linear_luma: Number(computePercentile(nonSkyLinearLumas, 0.05).toFixed(5)),
    p50_linear_luma: Number(computePercentile(nonSkyLinearLumas, 0.50).toFixed(5)),
    p95_linear_luma: Number(computePercentile(nonSkyLinearLumas, 0.95).toFixed(5)),
    overexposed_pct: Number(((overexposedCount / Math.max(1, nonSkyCount)) * 100).toFixed(2)),
  };
}
