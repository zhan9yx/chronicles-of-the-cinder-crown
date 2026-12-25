/**
 * @file scripts/engineering/lib/v5-preview/provenance.mjs
 * Mandatory watermark text, diagnostic AOV definitions, and strictly honest
 * non-native provenance receipts for V5-04 Offline CPU PBR Material Replay.
 */

export const V5_REPLAY_SCHEMA = 'seed_v5_cpu_pbr_stream_v2';
export const V5_PROVENANCE_SCHEMA = 'seed_v5_offline_cpu_replay_provenance_v1';
export const V5_RENDER_BACKEND = 'offline_cpu_material_replay';

export const WATERMARK_LINE_1 = 'OFFLINE CPU MATERIAL REPLAY';
export const WATERMARK_LINE_2 = 'APPROXIMATE LIGHTING / NOT NATIVE GODOT GPU';
export const WATERMARK_LINES = Object.freeze([WATERMARK_LINE_1, WATERMARK_LINE_2]);
export const WATERMARK_TEXT = `${WATERMARK_LINE_1}\n${WATERMARK_LINE_2}`;

export const ALL_AOVS = Object.freeze([
  'beauty',
  'albedo',
  'normal',
  'roughness',
  'kit_id',
  'owner_id',
  'depth',
]);

export const AOV_BITS = Object.freeze({
  beauty: 1 << 0,
  albedo: 1 << 1,
  normal: 1 << 2,
  roughness: 1 << 3,
  kit_id: 1 << 4,
  owner_id: 1 << 5,
  depth: 1 << 6,
});

export const HONEST_LIMITATIONS = Object.freeze([
  'Offline CPU material & lighting diagnostic replay only; NOT native Godot Forward+ GPU output',
  'Approximate GGX microfacet BRDF, hemisphere sky IBL, 3-cascade directional soft shadow map, and depth contact AO',
  'No native GPU shader execution, no SSR, no SSIL/SDFGI, no volumetric fog pass, no Decal pass, and no GPU frame timing',
  'Cannot satisfy native GPU delivery or performance acceptance gates',
]);

export function parseAovList(rawValue) {
  if (!rawValue || rawValue === 'all') return [...ALL_AOVS];
  const parts = String(rawValue)
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!parts.length) return [...ALL_AOVS];
  const seen = new Set();
  const out = [];
  for (const name of parts) {
    if (name === 'all') {
      for (const aov of ALL_AOVS) {
        if (!seen.has(aov)) {
          seen.add(aov);
          out.push(aov);
        }
      }
      continue;
    }
    if (!Object.prototype.hasOwnProperty.call(AOV_BITS, name)) {
      throw new Error(`Unknown V5-04 AOV pass "${name}". Expected one of: ${ALL_AOVS.join(', ')}, all`);
    }
    if (!seen.has(name)) {
      seen.add(name);
      out.push(name);
    }
  }
  return out;
}

export function aovListToMask(aovs) {
  let mask = 0;
  for (const name of aovs) {
    if (!Object.prototype.hasOwnProperty.call(AOV_BITS, name)) {
      throw new Error(`Unknown AOV pass: ${name}`);
    }
    mask |= AOV_BITS[name];
  }
  return mask;
}

export function buildNonNativeProvenance({
  shot,
  dimensions,
  scale = 1,
  aovs = {},
  sceneDigest = '',
  geometryDigest = '',
  snapshotSha256 = '',
  worldDumpSha256 = '',
  binarySha256 = '',
  surfaceKitSummary = null,
  kitPalette = null,
  ownerLegend = null,
  geometry = null,
  environment = null,
} = {}) {
  const hasBeauty = Boolean(aovs && aovs.beauty);
  return {
    schema: V5_PROVENANCE_SCHEMA,
    shot: shot ?? 'unknown',
    render_backend: V5_RENDER_BACKEND,
    proof_backend: V5_RENDER_BACKEND,
    is_native_godot_gpu: false,
    native_godot_forward_plus: false,
    forward_plus_equivalent: false,
    is_native_gpu_verified: false,
    is_cpu_replay: true,
    ssr_simulated: false,
    gpu_frame_time_available: false,
    watermark_required_on_beauty: true,
    watermark_burned: hasBeauty,
    watermark_lines: [...WATERMARK_LINES],
    dimensions: Array.isArray(dimensions) ? [...dimensions] : [1920, 1080],
    supersample_scale: scale,
    scene_digest: sceneDigest,
    geometry_digest: geometryDigest,
    snapshot_sha256: snapshotSha256,
    world_dump_sha256: worldDumpSha256,
    binary_sha256: binarySha256,
    surface_kit_binding: surfaceKitSummary,
    aovs,
    geometry_summary: geometry,
    environment_summary: environment,
    kit_id_palette: kitPalette,
    owner_id_legend: ownerLegend,
    limitations: [...HONEST_LIMITATIONS],
  };
}
