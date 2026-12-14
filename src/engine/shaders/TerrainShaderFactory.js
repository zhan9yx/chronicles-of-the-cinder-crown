import { bindLanternReceiver, patchLanternReceiver } from '../WarmLightPool.js';
/**
 * @file src/engine/shaders/TerrainShaderFactory.js
 * WP-01-03 Tiered Voxel Terrain PBR Material Factory.
 *
 * Quality tiers (static compile-time `#ifdef` branch pruning — zero runtime `if` for disabled features):
 * - LOW:    Single-layer terrain sampling (vertex colors + cavity AO + directional PBR + fog).
 *           Triplanar noise, bounded seasonal/material blending, and near-field normal relief
 *           are statically compiled OUT.
 * - MEDIUM: Bounded 2-band terrain blending + distance-faded near-field normals (14m..28m)
 *           + pale-stone glare damping. Expensive 3-plane triplanar micro-relief is compiled OUT.
 * - HIGH:   Conditional distance-faded 3-plane triplanar micro-relief (24m..48m), mortar grooves,
 *           derivative-filtered micro-bevel catchlight, and canopy subsurface wrap.
 *
 * All created materials are cached by `(tier, featureMask, materialRole)` and locked with
 * frozen `defines` through ShaderCompileThrashGuard.
 */

import * as THREE from 'three';
import {
  SHADER_QUALITY_TIERS,
  buildStaticShaderDefines,
  resolveShaderQualityConfig,
  preprocessGlslWithDefines,
  analyzeShaderVariantMetrics,
  ShaderMaterialCache,
  ShaderCompileThrashGuard,
} from '../ShaderQuality.js';

export const TERRAIN_MATERIAL_ROLES = Object.freeze({
  VOXEL_PBR: 'terrain_voxel_pbr',
  DISTANT_CHUNK: 'terrain_distant_chunk',
  FOLIAGE_VOXEL: 'terrain_foliage_voxel',
});

/* ============================================================================
 * STATIC `#ifdef`-GUARDED GLSL CHUNKS FOR TERRAIN PBR
 * ========================================================================== */

const TERRAIN_VERTEX_COMMON_CHUNK = /* glsl */ `
attribute float aMetal;
attribute float aCavity;
varying float vVoxelMetal;
varying float vAO;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
#ifdef USE_TRIPLANAR_MICRO_RELIEF
varying vec3 vLocalPos;
varying vec3 vLocalNormal;
#endif
`;

const TERRAIN_VERTEX_PROJECT_CHUNK = /* glsl */ `
vec4 mvxWorld = vec4( transformed, 1.0 );
vec3 mvxNorm = objectNormal;
#ifdef USE_INSTANCING
  mvxWorld = instanceMatrix * mvxWorld;
  mvxNorm = mat3( instanceMatrix ) * mvxNorm;
#endif
vWorldPos = ( modelMatrix * mvxWorld ).xyz;
vWorldNormal = normalize( mat3( modelMatrix ) * mvxNorm );
vVoxelMetal = aMetal;
vAO = clamp( 1.0 - aCavity, 0.0, 1.0 );
#ifdef USE_TRIPLANAR_MICRO_RELIEF
vLocalPos = transformed;
vLocalNormal = normalize( objectNormal );
#endif
`;

const TERRAIN_FRAGMENT_COMMON_CHUNK = /* glsl */ `
uniform float uShadowContrast;
uniform float uAmbientShadowFloor;
uniform float uBrightStoneDamp;
uniform vec3 uSunDirection;
uniform float uHostileSurfaceGloom;
uniform vec3 uSkyBounceColor;
uniform vec3 uGroundBounceColor;
uniform vec3 uHeightFogColor;
uniform vec4 uHeightFogParams;

varying float vVoxelMetal;
varying float vAO;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

#ifdef TERRAIN_BOUNDED_BLENDING
uniform vec4 uSeasonWeights;
uniform float uSnowAccumulation;
uniform float uSurfaceWetness;
uniform float uWetnessGloss;
#endif

#ifdef TERRAIN_NEAR_NORMALS
uniform float uNearNormalStartM;
uniform float uNearNormalEndM;
uniform float uMicroTextureStrength;
#endif

#ifdef USE_TRIPLANAR_MICRO_RELIEF
uniform float uMicroReliefStartM;
uniform float uMicroReliefEndM;
varying vec3 vLocalPos;
varying vec3 vLocalNormal;
#endif

#if defined( TERRAIN_NEAR_NORMALS ) || defined( USE_TRIPLANAR_MICRO_RELIEF )
float mvxHash21( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}

float mvxNoise2( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  f = f * f * ( 3.0 - 2.0 * f );
  float a = mvxHash21( i );
  float b = mvxHash21( i + vec2( 1.0, 0.0 ) );
  float c = mvxHash21( i + vec2( 0.0, 1.0 ) );
  float d = mvxHash21( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, f.x ), mix( c, d, f.x ), f.y );
}
#endif

#ifdef USE_TRIPLANAR_MICRO_RELIEF
float mvxTriplanarNoise2( vec3 pos, vec3 triW, vec2 freq ) {
  float nX = mvxNoise2( pos.zy * freq );
  float nY = mvxNoise2( pos.xz * freq );
  float nZ = mvxNoise2( pos.xy * freq );
  return nX * triW.x + nY * triW.y + nZ * triW.z;
}
#endif
`;

const TERRAIN_FRAGMENT_COLOR_CHUNK = /* glsl */ `
float mvxRawAO = clamp( vAO, 0.0, 1.0 );
float mvxMetal = clamp( vVoxelMetal, 0.0, 1.0 );
float mvxMatte = 1.0 - mvxMetal;
float mvxTargetRough = mix( 0.84, 0.34, mvxMetal );
float mvxTargetMetal = mix( 0.04, 0.86, mvxMetal );
vec3 mvxWN = normalize( vWorldNormal );

// Temper overly bright pale stone/cliff voxels to prevent glare bands beside waterfalls
float mvxLumaBase = dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
float mvxBrightDamp = smoothstep( 0.42, 0.82, mvxLumaBase ) * mvxMatte;
diffuseColor.rgb *= ( 1.0 - mvxBrightDamp * clamp( uBrightStoneDamp, 0.0, 0.32 ) );

#ifdef TERRAIN_SINGLE_LAYER
// LOW / Distant LOD: Single-layer vertex color + cavity AO only (zero multi-layer noise).
diffuseColor.rgb *= mix( 1.0, 0.82, clamp( uHostileSurfaceGloom, 0.0, 1.0 ) );
#endif

#ifdef TERRAIN_BOUNDED_BLENDING
// MEDIUM / HIGH: Bounded 2-band seasonal foliage, snow blanket, and wetness response.
float mvxCamDist = distance( cameraPosition, vWorldPos );
vec3 mvxSrgb = pow( max( diffuseColor.rgb, vec3( 0.0001 ) ), vec3( 0.4545 ) );
float mvxIsVeg = step( mvxSrgb.r * 1.05, mvxSrgb.g ) * step( mvxSrgb.b * 1.12, mvxSrgb.g ) * mvxMatte;

float mvxSeasonSum = max( uSeasonWeights.x + uSeasonWeights.y + uSeasonWeights.z + uSeasonWeights.w, 0.0001 );
vec4 mvxSW = uSeasonWeights / mvxSeasonSum;
vec3 mvxSeasonTint =
  vec3( 0.86, 1.14, 0.82 ) * mvxSW.x +
  vec3( 0.82, 1.08, 0.78 ) * mvxSW.y +
  vec3( 1.00, 0.98, 0.94 ) * mvxSW.z +
  vec3( 0.76, 0.88, 0.96 ) * mvxSW.w;
diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * mvxSeasonTint, mvxIsVeg * 0.72 );
mvxTargetRough = mix( mvxTargetRough, 0.92, mvxIsVeg );

// Bounded upward-normal snow accumulation (N.y > 0.55)
float mvxSnowMask = smoothstep( 0.50, 0.66, mvxWN.y ) * clamp( uSnowAccumulation, 0.0, 1.0 );
vec3 mvxSnowCol = mix( vec3( 0.56, 0.68, 0.84 ), vec3( 0.80, 0.84, 0.89 ), mvxRawAO );
diffuseColor.rgb = mix( diffuseColor.rgb, mvxSnowCol, mvxSnowMask * 0.85 );
mvxTargetRough = mix( mvxTargetRough, 0.72, mvxSnowMask );

// Bounded surface wetness darkening and specular gloss
float mvxWetEff = clamp( max( uSurfaceWetness, uWetnessGloss ) * ( 1.0 - mvxSnowMask * 0.85 ), 0.0, 1.0 );
diffuseColor.rgb *= mix( 1.0, 0.74, mvxWetEff * mvxMatte );
mvxTargetRough = clamp( mvxTargetRough - mvxWetEff * 0.34, 0.14, 0.96 );
diffuseColor.rgb *= mix( 1.0, 0.78, clamp( uHostileSurfaceGloom, 0.0, 1.0 ) );
#endif

#ifdef TERRAIN_NEAR_NORMALS
// MEDIUM / HIGH: Lightweight near-field surface relief strictly faded out past uNearNormalEndM
float mvxReliefH = 0.0;
float mvxNearNormalFade = ( 1.0 - smoothstep( uNearNormalStartM, uNearNormalEndM, distance( cameraPosition, vWorldPos ) ) )
  * clamp( uMicroTextureStrength, 0.0, 1.6 );
if ( mvxNearNormalFade > 0.004 ) {
  vec2 mvxNearUv = abs( mvxWN.y ) > 0.6 ? vWorldPos.xz : vec2( vWorldPos.x + vWorldPos.z, vWorldPos.y );
  float mvxNearGrain = ( mvxNoise2( mvxNearUv * 9.5 ) - 0.5 ) * mvxNearNormalFade;
  diffuseColor.rgb *= ( 1.0 + mvxNearGrain * 0.085 );
  mvxReliefH += mvxNearGrain * 0.0085;
}
#endif

#ifdef USE_TRIPLANAR_MICRO_RELIEF
// HIGH (or explicit toggle): Conditional distance-faded 3-plane triplanar micro-relief & ashlar mortar
float mvxTriCamDist = distance( cameraPosition, vWorldPos );
float mvxTriFade = ( 1.0 - smoothstep( uMicroReliefStartM, uMicroReliefEndM, mvxTriCamDist ) );
if ( mvxTriFade > 0.004 ) {
  float mvxAxisAlign = smoothstep( 0.90, 0.992, max( abs( mvxWN.x ), max( abs( mvxWN.y ), abs( mvxWN.z ) ) ) );
  vec3 mvxTriPos = mix( vLocalPos, vWorldPos, mvxAxisAlign );
  vec3 mvxTriN = abs( normalize( mix( vLocalNormal, mvxWN, mvxAxisAlign ) ) );
  vec3 mvxTriW = pow( max( mvxTriN, vec3( 0.0001 ) ), vec3( 4.0 ) );
  mvxTriW /= max( mvxTriW.x + mvxTriW.y + mvxTriW.z, 0.0001 );

  vec2 mvxTriPlane = mvxTriPos.zy * mvxTriW.x + mvxTriPos.xz * mvxTriW.y + mvxTriPos.xy * mvxTriW.z;
  float mvxFootprint = clamp( max( length( dFdx( mvxTriPlane ) ), length( dFdy( mvxTriPlane ) ) ), 0.0005, 0.35 );
  float mvxAaFade = ( 1.0 - smoothstep( 0.035, 0.14, mvxFootprint ) ) * mvxTriFade;

  float mvxTriGrain = ( mvxTriplanarNoise2( mvxTriPos, mvxTriW, vec2( 22.0, 22.0 ) ) - 0.5 ) * mvxAaFade;
  vec2 mvxBlockUv = mvxTriPlane / vec2( 0.64, 0.34 );
  vec2 mvxBlockFrac = fract( mvxBlockUv );
  float mvxMortar = ( 1.0 - smoothstep( 0.02, 0.07 + mvxFootprint * 0.6, min( min( mvxBlockFrac.x, 1.0 - mvxBlockFrac.x ), min( mvxBlockFrac.y, 1.0 - mvxBlockFrac.y ) ) ) )
    * mvxAaFade * mvxMatte;

  diffuseColor.rgb *= clamp( 1.0 + mvxTriGrain * 0.12 - mvxMortar * 0.18, 0.72, 1.12 );
  mvxTargetRough = clamp( mvxTargetRough + mvxMortar * 0.06 - mvxTriGrain * 0.04, 0.14, 0.96 );
  #ifdef TERRAIN_NEAR_NORMALS
  mvxReliefH += ( mvxTriGrain * 0.0115 - mvxMortar * 0.0085 );
  #endif
}
#endif
`;

const TERRAIN_FRAGMENT_ROUGHNESS_CHUNK = /* glsl */ `
roughnessFactor = clamp( mvxTargetRough * ( roughness / 0.80 ), 0.12, 0.98 );
`;

const TERRAIN_FRAGMENT_METALNESS_CHUNK = /* glsl */ `
metalnessFactor = clamp( max( metalnessFactor, mvxTargetMetal ), 0.0, 0.95 );
`;

const TERRAIN_FRAGMENT_NORMAL_CHUNK = /* glsl */ `
#ifdef TERRAIN_NEAR_NORMALS
vec3 mvxDpdx = dFdx( vViewPosition );
vec3 mvxDpdy = dFdy( vViewPosition );
float mvxDhdX = dFdx( mvxReliefH );
float mvxDhdY = dFdy( mvxReliefH );
if ( ( abs( mvxDhdX ) + abs( mvxDhdY ) ) > 1e-7 ) {
  vec3 mvxR1 = cross( mvxDpdy, normal );
  vec3 mvxR2 = cross( normal, mvxDpdx );
  float mvxDet = dot( mvxDpdx, mvxR1 );
  if ( abs( mvxDet ) > 1e-7 ) {
    vec3 mvxSurfGrad = sign( mvxDet ) * ( mvxDhdX * mvxR1 + mvxDhdY * mvxR2 );
    normal = normalize( abs( mvxDet ) * normal - mvxSurfGrad );
  }
}
#endif
`;

const TERRAIN_FRAGMENT_AO_CHUNK = /* glsl */ `
{
  float mvxContrast = clamp( uShadowContrast, 0.0, 2.0 );
  float mvxAmbFloor = clamp( uAmbientShadowFloor, 0.12, 0.60 );
  float mvxCurvedAO = pow( mvxRawAO, mix( 1.0, 1.85, clamp( mvxContrast, 0.0, 1.4 ) ) );
  float mvxFinalAO = mix( mvxAmbFloor, 1.0, mvxCurvedAO );
  reflectedLight.indirectDiffuse *= mvxFinalAO;
  reflectedLight.directDiffuse *= mix( 0.34, 1.0, smoothstep( 0.15, 0.85, mvxFinalAO ) );
  vec3 mvxSkyFill = mix( uGroundBounceColor, uSkyBounceColor, clamp( mvxWN.y * 0.5 + 0.5, 0.0, 1.0 ) );
  reflectedLight.indirectDiffuse += diffuseColor.rgb * mvxSkyFill * ( 0.14 * mvxFinalAO );
  #ifdef TERRAIN_SUBSURFACE_WRAP
  float mvxSunDot = dot( mvxWN, normalize( uSunDirection ) );
  float mvxWrap = clamp( ( mvxSunDot + 0.35 ) / 1.35, 0.0, 1.0 );
  reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 0.055, 0.080, 0.035 ) * mvxWrap * mvxFinalAO;
  #endif
}
`;

const TERRAIN_FRAGMENT_FOG_CHUNK = /* glsl */ `
#ifdef USE_FOG
  float mvxBaseFogF = 0.0;
  #ifdef FOG_EXP2
    mvxBaseFogF = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    mvxBaseFogF = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  float mvxValleyBand = exp( -max( vWorldPos.y - uHeightFogParams.x, 0.0 ) * uHeightFogParams.y );
  float mvxDistGate = smoothstep( 20.0, 170.0, vFogDepth ) * ( 1.0 - mvxBaseFogF * 0.82 );
  float mvxHeightMistF = clamp( mvxValleyBand * mvxDistGate * uHeightFogParams.z, 0.0, 0.50 );
  float mvxCombinedFogF = clamp( mvxBaseFogF + mvxHeightMistF * ( 1.0 - mvxBaseFogF ), 0.0, 1.0 );
  vec3 mvxFogTarget = mix( uHeightFogColor, fogColor, smoothstep( 0.45, 0.92, mvxBaseFogF ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, mvxFogTarget, mvxCombinedFogF );
#endif
`;

/**
 * Compute frozen static defines for a terrain material given resolved quality config and role.
 * Preserves Three.js `STANDARD: ''` required by MeshStandardMaterial.
 */
export function buildTerrainDefines(config, materialRole = TERRAIN_MATERIAL_ROLES.VOXEL_PBR) {
  const resolved = resolveShaderQualityConfig(config);
  const isDistant = materialRole === TERRAIN_MATERIAL_ROLES.DISTANT_CHUNK;
  const isFoliage = materialRole === TERRAIN_MATERIAL_ROLES.FOLIAGE_VOXEL;

  const extra = { STANDARD: '' };

  if (isDistant || resolved.tier === SHADER_QUALITY_TIERS.LOW) {
    extra.TERRAIN_SINGLE_LAYER = 1;
    if (isDistant) {
      extra.TERRAIN_DISTANT_LOD = 1;
    }
  } else {
    extra.TERRAIN_BOUNDED_BLENDING = 1;
    if (resolved.terrain.enableNearFieldNormals) {
      extra.TERRAIN_NEAR_NORMALS = 1;
    }
    if (resolved.tier === SHADER_QUALITY_TIERS.HIGH && resolved.terrain.enableVoxelBevelKerf) {
      extra.TERRAIN_VOXEL_BEVEL = 1;
    }
    if ((isFoliage || resolved.terrain.enableSubsurfaceWrap) && resolved.tier === SHADER_QUALITY_TIERS.HIGH) {
      extra.TERRAIN_SUBSURFACE_WRAP = 1;
    }
  }

  // Build effective feature map for defines: distant chunks explicitly prune triplanar micro-relief
  const effectiveFeatures = isDistant
    ? { ...resolved.features, triplanarMicroRelief: false }
    : resolved.features;

  return buildStaticShaderDefines(resolved.tier, effectiveFeatures, extra);
}

/**
 * Build default standalone terrain uniforms (or bind shared global uniforms supplied by caller).
 */
export function buildTerrainUniforms(config, options = {}) {
  const resolved = resolveShaderQualityConfig(config);
  const season = options.sharedSeasonUniforms || {};
  const lighting = options.sharedLightingUniforms || {};

  return {
    uShadowContrast: lighting.uShadowContrast || { value: 1.0 },
    uAmbientShadowFloor: lighting.uAmbientShadowFloor || { value: 0.24 },
    uBrightStoneDamp: { value: resolved.terrain.brightStoneDamp },
    uSunDirection: lighting.uSunDirection || { value: new THREE.Vector3(0.54, 0.64, 0.55).normalize() },
    uHostileSurfaceGloom: lighting.uHostileSurfaceGloom || { value: 0.0 },
    uSkyBounceColor: lighting.uSkyBounceColor || { value: new THREE.Color('#8cb8e8') },
    uGroundBounceColor: lighting.uGroundBounceColor || { value: new THREE.Color('#4a3a2c') },
    uHeightFogColor: lighting.uHeightFogColor || { value: new THREE.Color('#7a9ec2') },
    uHeightFogParams: lighting.uHeightFogParams || { value: new THREE.Vector4(2.2, 0.036, 0.24, 0.00064) },
    uSeasonWeights: season.uSeasonWeights || { value: new THREE.Vector4(0.0, 0.0, 1.0, 0.0) },
    uSnowAccumulation: season.uSnowAccumulation || { value: 0.0 },
    uSurfaceWetness: season.uSurfaceWetness || { value: 0.0 },
    uWetnessGloss: season.uWetnessGloss || { value: 0.0 },
    uMicroTextureStrength: lighting.uMicroTextureStrength || { value: resolved.terrain.microTextureStrength },
    uNearNormalStartM: { value: resolved.terrain.nearNormalStartM },
    uNearNormalEndM: { value: resolved.terrain.nearNormalEndM },
    uMicroReliefStartM: { value: resolved.terrain.microReliefStartM },
    uMicroReliefEndM: { value: resolved.terrain.microReliefEndM },
  };
}

/**
 * Assemble complete raw vertex & fragment templates and their statically preprocessed forms.
 */
export function buildTerrainShaderSources(config, materialRole = TERRAIN_MATERIAL_ROLES.VOXEL_PBR) {
  const resolved = resolveShaderQualityConfig(config);
  const defines = buildTerrainDefines(resolved, materialRole);

  const vertexTemplate = [
    '#include <common>',
    TERRAIN_VERTEX_COMMON_CHUNK,
    'void main() {',
    '  #include <project_vertex>',
    TERRAIN_VERTEX_PROJECT_CHUNK,
    '}',
  ].join('\n');

  const fragmentTemplate = [
    '#include <common>',
    TERRAIN_FRAGMENT_COMMON_CHUNK,
    'void main() {',
    '  #include <color_fragment>',
    TERRAIN_FRAGMENT_COLOR_CHUNK,
    '  #include <roughnessmap_fragment>',
    TERRAIN_FRAGMENT_ROUGHNESS_CHUNK,
    '  #include <metalnessmap_fragment>',
    TERRAIN_FRAGMENT_METALNESS_CHUNK,
    '  #include <normal_fragment_maps>',
    TERRAIN_FRAGMENT_NORMAL_CHUNK,
    '  #include <aomap_fragment>',
    TERRAIN_FRAGMENT_AO_CHUNK,
    '  #include <fog_fragment>',
    TERRAIN_FRAGMENT_FOG_CHUNK,
    '}',
  ].join('\n');

  const metrics = analyzeShaderVariantMetrics(vertexTemplate, fragmentTemplate, defines);

  return Object.freeze({
    tier: resolved.tier,
    featureMask: resolved.featureMask,
    materialRole,
    defines,
    vertexTemplate,
    fragmentTemplate,
    preprocessedVertex: metrics.preprocessedVertex,
    preprocessedFragment: metrics.preprocessedFragment,
    metrics,
  });
}

/**
 * Apply WP-01-03 terrain GLSL patches to a Three.js shader object inside `onBeforeCompile`.
 */
export function applyTerrainShaderPatch(shader, uniforms, defines) {
  Object.assign(shader.uniforms, uniforms);

  const vertCommon = preprocessGlslWithDefines(TERRAIN_VERTEX_COMMON_CHUNK, defines);
  const vertProject = preprocessGlslWithDefines(TERRAIN_VERTEX_PROJECT_CHUNK, defines);
  const fragCommon = preprocessGlslWithDefines(TERRAIN_FRAGMENT_COMMON_CHUNK, defines);
  const fragColor = preprocessGlslWithDefines(TERRAIN_FRAGMENT_COLOR_CHUNK, defines);
  const fragRough = preprocessGlslWithDefines(TERRAIN_FRAGMENT_ROUGHNESS_CHUNK, defines);
  const fragMetal = preprocessGlslWithDefines(TERRAIN_FRAGMENT_METALNESS_CHUNK, defines);
  const fragNormal = preprocessGlslWithDefines(TERRAIN_FRAGMENT_NORMAL_CHUNK, defines);
  const fragAo = preprocessGlslWithDefines(TERRAIN_FRAGMENT_AO_CHUNK, defines);
  const fragFog = preprocessGlslWithDefines(TERRAIN_FRAGMENT_FOG_CHUNK, defines);

  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${vertCommon}`)
    .replace('#include <project_vertex>', `#include <project_vertex>\n${vertProject}`);

  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${fragCommon}`)
    .replace('#include <color_fragment>', `#include <color_fragment>\n${fragColor}`)
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${fragRough}`)
    .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${fragMetal}`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${fragNormal}`)
    .replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${fragAo}`)
    .replace('#include <fog_fragment>', fragFog);

  return shader;
}

/**
 * TerrainShaderFactory with shared `(tier, featureMask, materialRole)` material cache
 * and ShaderCompileThrashGuard enforcement.
 */
export class TerrainShaderFactory {
  constructor(options = {}) {
    this.thrashGuard = options.thrashGuard || new ShaderCompileThrashGuard({
      throwOnViolation: options.throwOnViolation !== false,
    });
    this.cache = options.cache || new ShaderMaterialCache({ thrashGuard: this.thrashGuard });
    this.defaultUniforms = {
      sharedSeasonUniforms: options.sharedSeasonUniforms || null,
      sharedLightingUniforms: options.sharedLightingUniforms || null,
    };
  }

  /**
   * Retrieve or build a cached terrain MeshStandardMaterial for the given quality config and role.
   */
  getTerrainMaterial(tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM, options = {}) {
    const resolved = resolveShaderQualityConfig(tierOrConfig, options.featureOverrides || null);
    const materialRole = options.materialRole || TERRAIN_MATERIAL_ROLES.VOXEL_PBR;
    const isDistant = materialRole === TERRAIN_MATERIAL_ROLES.DISTANT_CHUNK;
    // Distant chunk ignores triplanarMicroRelief bit so it shares a single ultra-light program
    const effectiveMask = isDistant ? (resolved.featureMask & ~1) : resolved.featureMask;

    const { material, cacheKey, cacheHit } = this.cache.getOrCreate({
      tier: resolved.tier,
      featureMask: effectiveMask,
      materialRole,
      create: ({ cacheKey: key }) => {
        const defines = buildTerrainDefines(resolved, materialRole);
        const uniforms = buildTerrainUniforms(resolved, {
          sharedSeasonUniforms: options.sharedSeasonUniforms || this.defaultUniforms.sharedSeasonUniforms,
          sharedLightingUniforms: options.sharedLightingUniforms || this.defaultUniforms.sharedLightingUniforms,
        });
        const sources = buildTerrainShaderSources(resolved, materialRole);

        const mat = new THREE.MeshStandardMaterial({
          name: `WP0103_${key}`,
          vertexColors: true,
          roughness: materialRole === TERRAIN_MATERIAL_ROLES.FOLIAGE_VOXEL ? 0.92 : 0.80,
          metalness: 0.05,
          flatShading: false,
          ...(options.materialOverrides || {}),
        });

        mat.customProgramCacheKey = () => `wp0103-terrain-${key}`;
        const fires = bindLanternReceiver(mat);
        mat.onBeforeCompile = (shader) => {
          applyTerrainShaderPatch(shader, uniforms, defines);
          if (materialRole !== TERRAIN_MATERIAL_ROLES.DISTANT_CHUNK) patchLanternReceiver(shader, fires);
          mat.userData.compiledShader = shader;
        };

        mat.userData = mat.userData || {};
        mat.userData.shaderQualityTier = resolved.tier;
        mat.userData.shaderFeatureMask = effectiveMask;
        mat.userData.shaderRole = materialRole;
        mat.userData.shaderCacheKey = key;
        mat.userData.shaderUniforms = uniforms;
        mat.userData.shaderSources = sources;

        this.thrashGuard.protectMaterial(mat, defines, {
          name: mat.name,
          cacheKey: key,
          tier: resolved.tier,
          featureMask: effectiveMask,
          materialRole,
        });

        return mat;
      },
    });

    if (options.returnMetadata === true) {
      return { material, cacheKey, cacheHit, config: resolved };
    }
    return material;
  }

  inspectVariant(tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM, options = {}) {
    const resolved = resolveShaderQualityConfig(tierOrConfig, options.featureOverrides || null);
    const materialRole = options.materialRole || TERRAIN_MATERIAL_ROLES.VOXEL_PBR;
    return buildTerrainShaderSources(resolved, materialRole);
  }

  disposeTierCache(tier = null) {
    return this.cache.disposeTierCache(tier);
  }

  getCacheStats() {
    return this.cache.getStats();
  }
}

export function createTerrainShaderFactory(options = {}) {
  return new TerrainShaderFactory(options);
}
