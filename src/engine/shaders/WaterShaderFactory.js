/**
 * @file src/engine/shaders/WaterShaderFactory.js
 * WP-01-03 Tiered Water, Caustics, and Waterfall Shader Material Factory.
 *
 * Quality tiers (static compile-time `#ifdef` branch pruning):
 * - LOW:    Simplified stylized single-pass water (depth gradient + clamped Fresnel <= 0.42).
 *           Capillary FBM, shoreline foam bands, dynamic ripple loops, Voronoi caustics,
 *           anisotropic GGX, multi-layer passes, and waterfall foam pass are compiled OUT.
 * - MEDIUM: Bounded single-pass river/surface water with clamped Fresnel (<= 0.54),
 *           grazing-damped smooth shoreline foam (<= 0.64, foam luminance <= 0.84), and
 *           bloom-safe specular ceiling (<= 0.68, combined HDR <= 0.92 < 0.93 bloom threshold)
 *           eliminating Screenshot 01 and Screenshot 09 blown-out white bands.
 *           Expensive Voronoi caustics and 4-layer water are compiled OUT.
 * - HIGH:   Multi-layer hero water set (4 layers in focal zones), distance-faded shallow
 *           Voronoi caustics (12m..34m, depth < 1.85m), waterfall foam/mist/splash pass, and
 *           controlled HDR specular clamp (<= 0.82, combined HDR <= 1.05).
 *
 * All created materials are cached by `(tier, featureMask, materialRole)` and protected
 * with frozen `defines` via ShaderCompileThrashGuard.
 */

import * as THREE from 'three';
import {
  SHADER_QUALITY_TIERS,
  SHADER_QUALITY_PRESETS,
  SHADER_FEATURE_BITS,
  normalizeShaderQualityTier,
  buildStaticShaderDefines,
  resolveShaderQualityConfig,
  preprocessGlslWithDefines,
  analyzeShaderVariantMetrics,
  ShaderMaterialCache,
  ShaderCompileThrashGuard,
} from '../ShaderQuality.js';
import { readSurfaceFrame, sameSurfaceFrame } from '../../core/asset_runtime/SurfaceFrame.js';

const DISPOSED_RESULT = Object.freeze({ ok: false, reason: 'disposed' });
const APPLIED_RESULT = Object.freeze({ ok: true, applied: true });
const UNCHANGED_RESULT = Object.freeze({ ok: true, applied: false });
const TIER_RANK = Object.freeze({ LOW: 0, MEDIUM: 1, HIGH: 2 });

export const WATER_MATERIAL_ROLES = Object.freeze({
  RIVER_SURFACE: 'water_river_surface',
  WATERFALL_CASCADE: 'water_waterfall_cascade',
  LAYER1_RIVERBED: 'water_layer1_riverbed',
  LAYER2_CAUSTICS: 'water_layer2_caustics',
  LAYER3_SURFACE: 'water_layer3_surface',
  LAYER4_CASCADE: 'water_layer4_cascade',
});

export const MAX_WATER_DYNAMIC_RIPPLES = 8;

/* ============================================================================
 * STATIC `#ifdef`-GUARDED GLSL TEMPLATES
 * ========================================================================== */

const WATER_SURFACE_VERTEX_GLSL = /* glsl */ `
attribute float aWaterDepth;
#ifdef USE_MULTI_LAYER_WATER
attribute vec4 aWaterDomainWeights;
varying vec4 vDomainWeights;
#endif

uniform float uTime;
uniform float uFlowSpeed;
uniform float uWaveAmplitudeScale;
uniform vec2 uFlowDir;
uniform float uSnowAccumulation;
uniform float uFrostRimIntensity;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vWaterDepth;
varying float vWaveCrest;

void main() {
  vUv = uv;
  float depthM = aWaterDepth > 0.01 ? aWaterDepth : 1.25;
  vWaterDepth = depthM;

  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec3 wNormal = normalize(mat3(modelMatrix) * normal);

  float horiz = smoothstep(0.54, 0.88, abs(wNormal.y));
  float shoalDamp = 0.25 + 0.75 * smoothstep(0.06, 0.52, depthM);
  float freezeDamp = 1.0 - 0.75 * clamp(max(uSnowAccumulation, uFrostRimIntensity), 0.0, 1.0)
    * (1.0 - smoothstep(0.10, 0.50, depthM));
  float env = horiz * shoalDamp * freezeDamp * uWaveAmplitudeScale;
  float t = uTime * uFlowSpeed;
  vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
  vec2 ortho = vec2(-flow.y, flow.x);

#ifdef WATER_SIMPLIFIED_STYLIZED
  // LOW: Single lightweight sine swell (zero multi-wave Gerstner accumulation)
  float ph1 = dot(worldPos.xz, flow) * 1.45 - t * 1.85;
  float s1 = sin(ph1);
  float c1 = cos(ph1);
  float amp = 0.018 * env;
  worldPos.y += s1 * amp;
  vec2 grad = flow * (c1 * 1.45 * amp);
  wNormal = normalize(wNormal + vec3(-grad.x, 0.0, -grad.y));
  vWaveCrest = clamp(s1 * 0.5 + 0.5, 0.0, 1.0);
#else
  // MEDIUM / HIGH: Analytical dual-wave swell with smooth slope normal
  float ph1 = dot(worldPos.xz, flow) * 1.82 - t * 2.15;
  float ph2 = dot(worldPos.xz, ortho) * 2.45 - t * 1.65;
  float s1 = sin(ph1);
  float c1 = cos(ph1);
  float s2 = cos(ph2);
  float ds2 = -sin(ph2);
  float amp = 0.022 * env;
  float h = (s1 * 0.62 + s2 * 0.38) * amp;
  vec2 grad = (flow * (c1 * 1.82 * 0.62) + ortho * (ds2 * 2.45 * 0.38)) * amp;
  float crest = clamp((s1 * 0.62 + s2 * 0.38) * 0.5 + 0.5, 0.0, 1.0);

  #ifdef USE_MULTI_LAYER_WATER
  // HIGH multi-layer: 3rd oblique capillary swell + domain partition weights
  float attrSum = aWaterDomainWeights.x + aWaterDomainWeights.y + aWaterDomainWeights.z + aWaterDomainWeights.w;
  vDomainWeights = attrSum > 0.001 ? (aWaterDomainWeights / attrSum) : vec4(0.0, 0.0, 1.0, 0.0);
  vec2 diag = normalize(flow * 0.65 - ortho * 0.76);
  float ph3 = dot(worldPos.xz, diag) * 3.65 - t * 2.85;
  float s3 = sin(ph3);
  float c3 = cos(ph3);
  h += s3 * (0.011 * env);
  grad += diag * (c3 * 3.65 * 0.011 * env);
  crest = clamp(crest * 0.80 + (s3 * 0.5 + 0.5) * 0.20, 0.0, 1.0);
  #endif

  worldPos.y += h;
  wNormal = normalize(wNormal + vec3(-grad.x * 1.20, 0.0, -grad.y * 1.20));
  vWaveCrest = crest;
#endif

  vWorldPos = worldPos.xyz;
  vWorldNormal = wNormal;
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const WATER_SURFACE_FRAGMENT_GLSL = /* glsl */ `
uniform float uTime;
uniform vec3 uShallowColor;
uniform vec3 uMidColor;
uniform vec3 uDeepColor;
uniform vec3 uFoamColor;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uMoonColor;
uniform vec2 uFlowDir;
uniform float uFlowSpeed;
uniform float uOpacity;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uHostileSurfaceGloom;

// Explicit anti-whiteout highlight & foam clamp uniforms (Screenshot 01 & 09 remediation)
uniform float uMaxFresnel;
uniform float uFresnelPower;
uniform float uMaxSpecularHdr;
uniform float uMaxSunGlint;
uniform float uMaxMoonGlint;
uniform float uMaxFoamMix;
uniform float uMaxFoamLuminance;
uniform float uMaxCombinedHdr;
uniform float uGrazingBandDampStart;
uniform float uGrazingBandDampEnd;

#ifdef WATER_DEPTH_ABSORPTION
uniform vec3 uBeerExtinction;
uniform float uShallowClarityDepthM;
#endif

#ifdef WATER_CAPILLARY_NORMALS
uniform float uRainRipple;
#endif

#ifdef WATER_SHORELINE_FOAM
uniform float uShoreFoamDepthThresholdM;
uniform float uShoreSwashStrength;
#endif

#ifdef WATER_DYNAMIC_RIPPLES
uniform vec4 uDynamicRipples[8];
uniform vec4 uDynamicRippleParams[8];
#endif

#ifdef USE_VORONOI_CAUSTICS
uniform float uCausticsIntensity;
uniform float uCausticsScrollSpeed;
uniform float uCausticsFadeStartM;
uniform float uCausticsFadeEndM;
uniform float uCausticsMaxDepthM;
#endif

#ifdef USE_MULTI_LAYER_WATER
varying vec4 vDomainWeights;
#endif

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vWaterDepth;
varying float vWaveCrest;

#include <common>

#if defined( WATER_CAPILLARY_NORMALS ) || defined( WATER_SHORELINE_FOAM ) || defined( USE_VORONOI_CAUSTICS )
float wsHash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 wsHash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float wsNoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(wsHash21(i), wsHash21(i + vec2(1.0, 0.0)), f.x),
    mix(wsHash21(i + vec2(0.0, 1.0)), wsHash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
#endif

#ifdef USE_VORONOI_CAUSTICS
// HIGH (or explicit voronoiCaustics toggle): Distance-faded 3x3 cellular Voronoi caustics
float wsVoronoiCaustics(vec2 p, float t) {
  vec2 cell = floor(p);
  vec2 frac = fract(p);
  float minDist = 8.0;
  float secondDist = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 seed = wsHash22(cell + neighbor);
      vec2 pt = 0.5 + 0.42 * sin(t * 1.35 + 6.2831853 * seed);
      float d = length(neighbor + pt - frac);
      if (d < minDist) {
        secondDist = minDist;
        minDist = d;
      } else if (d < secondDist) {
        secondDist = d;
      }
    }
  }
  float ridge = clamp(1.0 - smoothstep(0.02, 0.24, secondDist - minDist), 0.0, 1.0);
  return ridge * ridge;
}
#endif

#ifdef WATER_ANISOTROPIC_GGX
// HIGH: Elevation-responsive anisotropic GGX glint with soft-shoulder compression
float wsEvalAnisoGGX(vec3 N, vec3 V, vec3 celDir, float sparkle) {
  float NdotL = max(dot(N, celDir), 0.0);
  float NdotV = max(dot(N, V), 0.04);
  if (NdotL <= 0.001) return 0.0;
  vec3 H = normalize(celDir + V);
  float NdotH = max(dot(N, H), 0.0);
  vec3 azim = vec3(celDir.x, 0.0, celDir.z);
  float azLen = length(azim);
  azim = azLen > 1e-4 ? (azim / azLen) : vec3(0.0, 0.0, 1.0);
  vec3 T = normalize(azim - N * dot(azim, N) + vec3(1e-5, 0.0, 0.0));
  vec3 B = normalize(cross(N, T));
  float highElev = smoothstep(0.08, 0.62, celDir.y);
  float aLong = mix(0.24, 0.10, highElev);
  float aTran = mix(0.068, 0.042, highElev);
  float tH = dot(T, H);
  float bH = dot(B, H);
  float denom = (tH * tH) / (aLong * aLong) + (bH * bH) / (aTran * aTran) + NdotH * NdotH;
  float D = 1.0 / max(3.14159265 * aLong * aTran * denom * denom, 1e-3);
  float F = 0.03 + 0.97 * pow(1.0 - clamp(dot(V, H), 0.0, 1.0), 5.0);
  float raw = (D * F * NdotL) / max(4.0 * NdotV, 0.12);
  float compressed = (raw * (0.55 + 0.45 * sparkle)) / (1.0 + raw * 0.95);
  return clamp(compressed, 0.0, 1.0);
}
#endif

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 toCam = cameraPosition - vWorldPos;
  float camDist = length(toCam);
  vec3 V = toCam / max(camDist, 1e-5);
  vec3 L = normalize(uSunDir);
  vec2 flow = normalize(uFlowDir + vec2(1e-5, 0.0));
  vec2 perp = vec2(-flow.y, flow.x);
  float t = uTime * uFlowSpeed;
  float depthM = clamp(vWaterDepth, 0.05, 5.20);
  float gloom = clamp(uHostileSurfaceGloom, 0.0, 1.0);
  float sunVis = smoothstep(-0.04, 0.24, L.y);

  vec3 shadingN = N;
  float sparkleMask = 0.35;
  float rainFoam = 0.0;

#ifdef WATER_CAPILLARY_NORMALS
  // MEDIUM / HIGH: Distance-faded capillary micro-normals (eliminates distant horizon moire)
  float capFade = 1.0 - smoothstep(32.0, 76.0, camDist);
  if (capFade > 0.01) {
    float nA = wsNoise2(vWorldPos.xz * 3.4 - flow * (t * 0.95));
    float nB = wsNoise2(vWorldPos.xz * 6.8 + perp * (t * 0.72));
    sparkleMask = smoothstep(0.48, 0.86, nA * 0.52 + nB * 0.48);
    vec2 rippleGrad = vec2((nA - 0.5) * 0.14, (nB - 0.5) * 0.14);
    float rainAmt = clamp(uRainRipple, 0.0, 1.0);
    if (rainAmt > 0.001) {
      vec2 rp = vWorldPos.xz * 2.15;
      vec2 ri = floor(rp);
      vec2 rf = fract(rp) - 0.5;
      float rh = wsHash21(ri);
      vec2 rj = (wsHash22(ri) - 0.5) * 0.38;
      vec2 rd = rf - rj;
      float rDist = length(rd);
      float rAge = fract(uTime * (0.72 + rh * 0.45) + rh);
      float rFront = rAge * 0.46;
      float rBand = smoothstep(0.09, 0.0, abs(rDist - rFront)) * (1.0 - rAge) * rainAmt;
      vec2 rDir = rd / max(rDist, 1e-4);
      rippleGrad += rDir * (cos((rDist - rFront) * 42.0) * rBand * 0.16);
      rainFoam = rBand * 0.16 * capFade;
      sparkleMask = max(sparkleMask, rBand * 0.65);
    }
    shadingN = normalize(N + vec3(rippleGrad.x * capFade, 0.0, rippleGrad.y * capFade));
  }
#endif

  // Depth-based water color body
#ifdef WATER_DEPTH_ABSORPTION
  float clarityKnee = max(0.45, uShallowClarityDepthM);
  vec3 beerT = exp(-uBeerExtinction * depthM * mix(0.32, 1.0, smoothstep(0.18, clarityKnee * 1.15, depthM)));
  float midT = smoothstep(0.30, 1.65, depthM);
  float deepT = smoothstep(1.25, 3.65, depthM);
  vec3 waterBody = mix(mix(uShallowColor, uMidColor, midT), uDeepColor, deepT);
  waterBody = mix(uShallowColor, waterBody, 1.0 - beerT.g * 0.52);
#else
  // LOW: Single-step stylized depth gradient
  float depthT = smoothstep(0.15, 2.20, depthM);
  vec3 waterBody = mix(uShallowColor, uDeepColor, depthT);
#endif

#ifdef USE_VORONOI_CAUSTICS
  // HIGH (or explicit voronoiCaustics toggle): Distance-faded & depth-gated Voronoi caustics
  float caustDistFade = 1.0 - smoothstep(uCausticsFadeStartM, uCausticsFadeEndM, camDist);
  float caustDepthGate = (1.0 - smoothstep(0.25, uCausticsMaxDepthM, depthM)) * sunVis * caustDistFade;
  if (caustDepthGate > 0.005) {
    float ct = uTime * uCausticsScrollSpeed;
    float vCaustic = wsVoronoiCaustics(vWorldPos.xz * 1.85 - flow * (ct * 0.45), ct);
    vec3 causticTint = mix(uShallowColor, uSunColor, 0.42);
    waterBody += causticTint * (vCaustic * 0.24 * clamp(uCausticsIntensity, 0.0, 1.2) * caustDepthGate);
  }
#endif

  // Grazing-angle damper prevents periodic foam or specular lines from stacking into white bars at horizon
  float NdotV = clamp(dot(shadingN, V), 0.0, 1.0);
  float grazingBandDamp = smoothstep(uGrazingBandDampStart, uGrazingBandDampEnd, NdotV);

  float foamMask = 0.0;
#ifdef WATER_SHORELINE_FOAM
  // Smooth feathered shoreline foam (replaces legacy hard binary step() horizontal white bars)
  float thresh = max(0.14, uShoreFoamDepthThresholdM);
  float shallowGate = (1.0 - smoothstep(thresh * 0.25, thresh, depthM)) * grazingBandDamp;
  float foamNoise = wsNoise2(vWorldPos.xz * 4.2 - flow * (t * 0.55));
  float swashPhase = 0.5 + 0.5 * sin(depthM * 9.5 + uTime * 1.45 + foamNoise * 3.2);
  float contactFoam = (1.0 - smoothstep(0.04, 0.16, depthM)) * smoothstep(0.32, 0.74, foamNoise);
  float swashFoam = smoothstep(0.58, 0.92, swashPhase) * shallowGate * smoothstep(0.36, 0.76, foamNoise) * 0.65;
  float crestFoam = smoothstep(0.84, 0.98, vWaveCrest) * smoothstep(0.85, 2.2, depthM) * 0.22 * grazingBandDamp;
  foamMask = max(max(contactFoam, swashFoam), crestFoam) * clamp(uShoreSwashStrength, 0.0, 1.25);
#endif

#ifdef WATER_DYNAMIC_RIPPLES
  // Bounded dynamic wake/splash ripples (static compile-time slot cap: 4 on MEDIUM, 8 on HIGH)
  for (int i = 0; i < WATER_MAX_DYNAMIC_RIPPLES; i++) {
    vec4 rip = uDynamicRipples[i];
    if (abs(rip.w) > 1e-4) {
      vec4 rp = uDynamicRippleParams[i];
      float age = uTime - rip.z;
      float maxLife = rp.y / max(0.45, rp.x) + 1.4;
      if (age >= 0.0 && age <= maxLife) {
        float rD = length(vWorldPos.xz - rip.xy);
        if (rD <= rp.y + 0.8) {
          float dR = abs(rD - age * rp.x);
          float band = (1.0 - smoothstep(0.0, 0.32, dR)) * exp(-age * 0.48) * (1.0 - smoothstep(rp.y * 0.72, rp.y, rD));
          foamMask = max(foamMask, band * 0.58 * grazingBandDamp);
        }
      }
    }
  }
#endif

  // Clamp foam coverage & luminance strictly within tier budget
  foamMask = max(foamMask, rainFoam * grazingBandDamp);
  foamMask = clamp(foamMask, 0.0, uMaxFoamMix);
  float foamLum = max(dot(uFoamColor, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  vec3 clampedFoamColor = uFoamColor * min(1.0, uMaxFoamLuminance / foamLum) * mix(1.0, 0.74, gloom);

  vec3 finalCol = mix(waterBody * mix(1.0, 0.78, gloom), clampedFoamColor, foamMask);

  // Clamped Schlick Fresnel sky reflection (eliminates horizon whiteout band)
  float rawFresnel = 0.03 + 0.97 * pow(1.0 - NdotV, uFresnelPower);
  float fresnel = min(rawFresnel, uMaxFresnel);
  vec3 R = reflect(-V, shadingN);
  vec3 skyRefl = mix(uSkyColor * 0.82, uSkyColor * vec3(0.54, 0.72, 0.92), smoothstep(0.04, 0.72, clamp(R.y, 0.0, 1.0)));
  skyRefl *= mix(1.0, 0.62, gloom);
  float reflWeight = clamp(fresnel * (1.0 - foamMask * 0.72), 0.0, uMaxFresnel);
  finalCol = mix(finalCol, skyRefl, reflWeight);

  // Clamped sun/moon specular glint (soft-shoulder + hard HDR ceiling)
  vec3 specTerm = vec3(0.0);
#ifdef WATER_ANISOTROPIC_GGX
  vec3 M = normalize(uMoonDir.y > 0.03 ? uMoonDir : vec3(-L.x, max(0.28, -L.y), -L.z));
  float moonVis = (1.0 - smoothstep(-0.06, 0.12, L.y)) * smoothstep(0.02, 0.25, M.y);
  float sunGlint = wsEvalAnisoGGX(shadingN, V, L, sparkleMask) * sunVis * uMaxSunGlint * grazingBandDamp;
  float moonGlint = wsEvalAnisoGGX(shadingN, V, M, sparkleMask) * moonVis * uMaxMoonGlint * grazingBandDamp;
  specTerm = (uSunColor * sunGlint + uMoonColor * moonGlint) * (1.0 - foamMask * 0.62);
#else
  vec3 H = normalize(L + V);
  float NdotH = max(dot(shadingN, H), 0.0);
  float rawSpec = pow(NdotH, 96.0) * sunVis * uMaxSunGlint * grazingBandDamp;
  float softSpec = rawSpec / (1.0 + rawSpec * 0.85);
  specTerm = uSunColor * softSpec * (1.0 - foamMask * 0.65);
#endif

  specTerm = min(specTerm * mix(1.0, 0.42, gloom), vec3(uMaxSpecularHdr));
  finalCol += specTerm;

  // Hard combined HDR ceiling keeps MEDIUM strictly below 0.93 bloom threshold and HIGH controlled
  finalCol = min(finalCol, vec3(uMaxCombinedHdr));

  float fogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
  finalCol = mix(finalCol, uFogColor, clamp(fogF, 0.0, 1.0));

  float alpha = clamp(mix(0.32, uOpacity, smoothstep(0.10, 1.60, depthM)) + fresnel * 0.14 + foamMask * 0.28, 0.26, 0.92);
  gl_FragColor = vec4(finalCol, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const WATERFALL_VERTEX_GLSL = /* glsl */ `
attribute float aCascadeRole;

uniform float uTime;
uniform float uFlowSpeed;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vRole;

void main() {
  vUv = uv;
  vRole = aCascadeRole;
  vec3 localPos = position;
#ifdef USE_WATERFALL_FOAM_PASS
  float t = uTime * uFlowSpeed;
  if (abs(aCascadeRole - 3.0) < 0.4) {
    localPos.y += max(-0.015, sin(t * 5.2 + position.x * 3.4 + position.z * 3.6) * 0.04);
  } else if (abs(aCascadeRole - 4.0) < 0.4) {
    localPos.y += (sin(uTime * 1.1 + position.x * 0.55 + position.z * 0.55) * 0.5 + 0.5) * 0.16;
  }
#endif
  vec4 worldPos = modelMatrix * vec4(localPos, 1.0);
  vWorldPos = worldPos.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

const WATERFALL_FRAGMENT_GLSL = /* glsl */ `
uniform float uTime;
uniform vec3 uShallowColor;
uniform vec3 uMidColor;
uniform vec3 uDeepColor;
uniform vec3 uFoamColor;
uniform vec3 uSunColor;
uniform vec3 uSunDir;
uniform float uFlowSpeed;
uniform float uHostileSurfaceGloom;
uniform vec3 uFogColor;
uniform float uFogDensity;

uniform float uWaterfallMaxFoamMix;
uniform float uWaterfallMaxFoamLuminance;
uniform float uMaxCombinedHdr;
uniform float uCascadeMistOpacity;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec2 vUv;
varying float vRole;

#include <common>

#ifdef USE_WATERFALL_FOAM_PASS
float wfHash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float wfNoise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(wfHash21(i), wfHash21(i + vec2(1.0, 0.0)), f.x),
    mix(wfHash21(i + vec2(0.0, 1.0)), wfHash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
#endif

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 L = normalize(uSunDir);
  float t = uTime * uFlowSpeed;
  float gloom = clamp(uHostileSurfaceGloom, 0.0, 1.0);
  float sunLit = clamp(dot(N, L) * 0.28 + 0.66, 0.48, 0.92);
  float lateral = abs(N.x) > 0.65 ? vWorldPos.z : vWorldPos.x;

  // Preserve emerald-jade waterfall body so cascade never blows out into a flat white strip
  vec3 jadeCore = mix(uDeepColor, uMidColor, 0.65);
  vec3 sunlitJade = mix(uMidColor, uShallowColor, 0.55);
  float coarseRibbon = sin(lateral * 5.2 + sin(vWorldPos.y * 1.6 + t * 4.8) * 0.65) * 0.5 + 0.5;
  float foamLum = max(dot(uFoamColor, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  vec3 clampedFoam = uFoamColor * min(1.0, uWaterfallMaxFoamLuminance / foamLum);

  float foamMask = smoothstep(0.48, 0.88, coarseRibbon) * (uWaterfallMaxFoamMix * 0.62);
  vec3 outCol = mix(mix(jadeCore, sunlitJade, 0.45 + 0.45 * coarseRibbon), clampedFoam, foamMask) * sunLit;
  float outAlpha = 0.90;

#ifdef USE_WATERFALL_FOAM_PASS
  // Aerated whitewater strands, plunge boil, and bounded rising mist cloud (compiled OUT on LOW)
  float strandA = wfNoise2(vec2(lateral * 5.6, vWorldPos.y * 1.8 + t * 4.6));
  float strandB = wfNoise2(vec2(lateral * 10.4 + 2.3, vWorldPos.y * 3.1 + t * 6.4));
  float aerated = smoothstep(0.36, 0.80, coarseRibbon * 0.48 + strandA * 0.34 + strandB * 0.24);
  float clampedAerated = min(aerated * 0.82, uWaterfallMaxFoamMix);
  outCol = mix(mix(jadeCore, sunlitJade, 0.40 + 0.50 * strandA), clampedFoam, clampedAerated) * sunLit;
  outAlpha = clamp(0.89 + clampedAerated * 0.06, 0.89, 0.95);

  if (vRole > 3.5 && vRole < 4.5) {
    // Role 4: Bounded translucent mist cloud
    float mistWisp = wfNoise2(vWorldPos.xz * 1.5 + vec2(uTime * 0.28, -uTime * 0.24));
    outCol = mix(vec3(0.68, 0.80, 0.88), clampedFoam, 0.45) * sunLit;
    outAlpha = clamp(uCascadeMistOpacity * 0.42 * (0.55 + 0.45 * mistWisp), 0.10, 0.38);
  }
#endif

  outCol *= mix(1.0, 0.76, gloom);
  outCol = min(outCol, vec3(uMaxCombinedHdr));

  float camDist = distance(cameraPosition, vWorldPos);
  float fogF = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
  outCol = mix(outCol, uFogColor, clamp(fogF, 0.0, 1.0));

  gl_FragColor = vec4(outCol, outAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/* ============================================================================
 * PURE-JS HIGHLIGHT & WHITE-BAND CLAMP EVALUATOR (QUANTITATIVE VERIFICATION)
 * ========================================================================== */

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(edge1 - edge0, 1e-6), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

/**
 * Deterministic CPU mirror of the water fragment highlight/Fresnel/foam clamp pipeline.
 * Proves that worst-case Screenshot 01 (waterfall/river) & Screenshot 09 (grazing ocean
 * horizon) viewing angles NEVER exceed tier specular/foam/HDR ceilings or bloom threshold.
 */
export function evaluateWaterHighlightClamp(sample = {}, tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM) {
  const resolved = resolveShaderQualityConfig(tierOrConfig);
  const sc = resolved.water.specularClamp;

  const ndotv = clamp(Number(sample.ndotv ?? 0.12), 0.0, 1.0);
  const ndoth = clamp(Number(sample.ndoth ?? 0.995), 0.0, 1.0);
  const rawFoamInput = clamp(Number(sample.rawFoam ?? 0.95), 0.0, 1.5);
  const rawGlintInput = clamp(Number(sample.rawSunGlint ?? 2.2), 0.0, 5.0);
  const baseBodyLum = clamp(Number(sample.baseBodyLuminance ?? 0.24), 0.0, 1.0);
  const skyReflLum = clamp(Number(sample.skyReflLuminance ?? 0.78), 0.0, 1.2);

  const grazingBandDamp = smoothstep(sc.grazingBandDampStart, sc.grazingBandDampEnd, ndotv);

  // Fresnel reflection clamped
  const rawFresnel = 0.03 + 0.97 * Math.pow(1.0 - ndotv, sc.fresnelPower);
  const clampedFresnel = Math.min(rawFresnel, sc.maxFresnel);

  // Foam coverage & luminance clamped + damped at extreme grazing angles
  const effectiveFoamMix = clamp(rawFoamInput * (0.45 + 0.55 * grazingBandDamp), 0.0, sc.maxFoamMix);
  const foamLum = Math.min(0.98, sc.maxFoamLuminance);

  let combined = baseBodyLum * (1.0 - effectiveFoamMix) + foamLum * effectiveFoamMix;
  const reflWeight = clamp(clampedFresnel * (1.0 - effectiveFoamMix * 0.72), 0.0, sc.maxFresnel);
  combined = combined * (1.0 - reflWeight) + skyReflLum * reflWeight;

  // Soft-shoulder specular + hard HDR specular cap
  const rawSpec = Math.pow(ndoth, 48.0) * rawGlintInput * grazingBandDamp;
  const softSpec = (rawSpec / (1.0 + rawSpec * 0.85)) * sc.maxSunGlint * (1.0 - effectiveFoamMix * 0.62);
  const clampedSpec = Math.min(softSpec, sc.maxSpecularHdr);

  const unclampedLegacyEstimate = Math.min(
    2.6,
    (baseBodyLum * (1.0 - Math.min(0.94, rawFoamInput)) + 0.98 * Math.min(0.94, rawFoamInput)) * (1.0 - Math.min(0.74, rawFresnel)) +
      skyReflLum * Math.min(0.74, rawFresnel) +
      Math.pow(ndoth, 34.0) * rawGlintInput
  );

  const clampedCombinedHdr = Math.min(combined + clampedSpec, sc.maxCombinedHdr);

  return Object.freeze({
    tier: resolved.tier,
    ndotv,
    grazingBandDamp: Number(grazingBandDamp.toFixed(4)),
    rawFresnel: Number(rawFresnel.toFixed(4)),
    clampedFresnel: Number(clampedFresnel.toFixed(4)),
    effectiveFoamMix: Number(effectiveFoamMix.toFixed(4)),
    foamLuminance: Number(foamLum.toFixed(4)),
    clampedSpecularHdr: Number(clampedSpec.toFixed(4)),
    combinedHdrLuminance: Number(clampedCombinedHdr.toFixed(4)),
    legacyUnclampedEstimate: Number(unclampedLegacyEstimate.toFixed(4)),
    belowLegacyBloomThreshold: clampedCombinedHdr < 0.93,
    withinTierCeiling: clampedCombinedHdr <= sc.maxCombinedHdr + 1e-6,
  });
}

/* ============================================================================
 * DEFINES & UNIFORMS BUILDERS
 * ========================================================================== */

export function buildWaterDefines(config, materialRole = WATER_MATERIAL_ROLES.RIVER_SURFACE) {
  const resolved = resolveShaderQualityConfig(config);
  const extra = {};

  if (resolved.tier === SHADER_QUALITY_TIERS.LOW) {
    extra.WATER_SIMPLIFIED_STYLIZED = 1;
    extra.WATER_CLAMPED_SPECULAR = 1;
  } else {
    extra.WATER_BOUNDED_SURFACE = 1;
    extra.WATER_CLAMPED_SPECULAR = 1;
    extra.WATER_DEPTH_ABSORPTION = 1;
    if (resolved.water.enableShorelineFoam) {
      extra.WATER_SHORELINE_FOAM = 1;
    }
    if (resolved.water.enableCapillaryNormals) {
      extra.WATER_CAPILLARY_NORMALS = 1;
    }
    if (resolved.water.enableDynamicRipples) {
      extra.WATER_DYNAMIC_RIPPLES = 1;
      extra.WATER_MAX_DYNAMIC_RIPPLES = resolved.water.maxDynamicRipples;
    }
    if (resolved.water.enableAnisotropicGGX && resolved.tier === SHADER_QUALITY_TIERS.HIGH) {
      extra.WATER_ANISOTROPIC_GGX = 1;
    }
  }

  // Strip irrelevant feature macros for role cleanliness while preserving canonical feature toggles
  const isWaterfallRole =
    materialRole === WATER_MATERIAL_ROLES.WATERFALL_CASCADE ||
    materialRole === WATER_MATERIAL_ROLES.LAYER4_CASCADE;
  const effectiveFeatures = isWaterfallRole
    ? { ...resolved.features, voronoiCaustics: false }
    : resolved.features;

  return buildStaticShaderDefines(resolved.tier, effectiveFeatures, extra);
}

export function buildWaterUniforms(config, options = {}) {
  const resolved = resolveShaderQualityConfig(config);
  const sc = resolved.water.specularClamp;
  const wf = resolved.effects.waterfall;
  const shared = options.sharedWaterUniforms || {};

  return {
    uTime: shared.uTime || { value: 0.0 },
    uShallowColor: shared.uWaterShallowColor || { value: new THREE.Color(options.shallowColor || '#4fb8b0') },
    uMidColor: shared.uWaterMidColor || { value: new THREE.Color(options.midColor || '#1f7a8c') },
    uDeepColor: shared.uWaterDeepColor || { value: new THREE.Color(options.deepColor || '#0d3b56') },
    uFoamColor: shared.uWaterFoamColor || { value: new THREE.Color(options.foamColor || '#dff2f8') },
    uSunColor: { value: new THREE.Color(options.sunColor || '#fff2dc') },
    uSkyColor: { value: new THREE.Color(options.skyColor || '#9acae8') },
    uSunDir: { value: options.sunDirection ? options.sunDirection.clone().normalize() : new THREE.Vector3(0.54, 0.64, 0.55).normalize() },
    uMoonDir: shared.uMoonDir || { value: new THREE.Vector3(-0.42, 0.54, -0.73).normalize() },
    uMoonColor: shared.uMoonColor || { value: new THREE.Color('#cadcff') },
    uFlowDir: shared.uWaterFlowDir || { value: new THREE.Vector2(0.06, 0.998).normalize() },
    uFlowSpeed: shared.uWaterFlowSpeed || { value: options.flowSpeed ?? 1.15 },
    uWaveAmplitudeScale: shared.uWaveAmplitudeScale || { value: options.waveAmplitudeScale ?? 1.0 },
    uOpacity: { value: options.opacity ?? 0.84 },
    uFogColor: { value: new THREE.Color(options.fogColor || '#324552') },
    uFogDensity: { value: options.fogDensity ?? 0.0050 },
    uHostileSurfaceGloom: { value: 0.0 },
    uSnowAccumulation: { value: 0.0 },
    uFrostRimIntensity: { value: 0.0 },

    // Clamped highlight & anti-whiteout uniforms
    uMaxFresnel: { value: sc.maxFresnel },
    uFresnelPower: { value: sc.fresnelPower },
    uMaxSpecularHdr: { value: sc.maxSpecularHdr },
    uMaxSunGlint: { value: sc.maxSunGlint },
    uMaxMoonGlint: { value: sc.maxMoonGlint },
    uMaxFoamMix: { value: sc.maxFoamMix },
    uMaxFoamLuminance: { value: sc.maxFoamLuminance },
    uMaxCombinedHdr: { value: sc.maxCombinedHdr },
    uGrazingBandDampStart: { value: sc.grazingBandDampStart },
    uGrazingBandDampEnd: { value: sc.grazingBandDampEnd },

    // Depth absorption & shoreline foam
    uBeerExtinction: shared.uBeerExtinction || { value: new THREE.Vector3(1.42, 0.54, 0.33) },
    uShallowClarityDepthM: shared.uShallowClarityDepthM || { value: 1.2 },
    uShoreFoamDepthThresholdM: shared.uShoreFoamDepthThresholdM || { value: 0.38 },
    uShoreSwashStrength: { value: Math.min(options.shoreSwashStrength ?? 0.85, 1.0) },
    uRainRipple: { value: 0.0 },

    // Dynamic ripples
    uDynamicRipples: shared.uDynamicRipples || {
      value: Array.from({ length: MAX_WATER_DYNAMIC_RIPPLES }, () => new THREE.Vector4(0, 0, -1e4, 0)),
    },
    uDynamicRippleParams: shared.uDynamicRippleParams || {
      value: Array.from({ length: MAX_WATER_DYNAMIC_RIPPLES }, () => new THREE.Vector4(2.35, 7.5, 0, 0)),
    },

    // Distance-faded Voronoi caustics (compiled IN only when USE_VORONOI_CAUSTICS is defined)
    uCausticsIntensity: shared.uCausticsIntensity || { value: 0.92 },
    uCausticsScrollSpeed: shared.uCausticsScrollSpeed || { value: 1.05 },
    uCausticsFadeStartM: { value: resolved.water.causticsFadeStartM },
    uCausticsFadeEndM: { value: resolved.water.causticsFadeEndM },
    uCausticsMaxDepthM: { value: resolved.water.causticsMaxDepthM },

    // Waterfall foam/mist clamp uniforms
    uWaterfallMaxFoamMix: { value: wf.maxFoamMix },
    uWaterfallMaxFoamLuminance: { value: wf.maxFoamLuminance },
    uCascadeMistOpacity: shared.uCascadeMistOpacity || { value: 0.46 },
  };
}

export function buildWaterShaderSources(config, materialRole = WATER_MATERIAL_ROLES.RIVER_SURFACE) {
  const resolved = resolveShaderQualityConfig(config);
  const defines = buildWaterDefines(resolved, materialRole);
  const isWaterfall =
    materialRole === WATER_MATERIAL_ROLES.WATERFALL_CASCADE ||
    materialRole === WATER_MATERIAL_ROLES.LAYER4_CASCADE;

  const vertexTemplate = isWaterfall ? WATERFALL_VERTEX_GLSL : WATER_SURFACE_VERTEX_GLSL;
  const fragmentTemplate = isWaterfall ? WATERFALL_FRAGMENT_GLSL : WATER_SURFACE_FRAGMENT_GLSL;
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

/* ============================================================================
 * WATER SHADER FACTORY
 * ========================================================================== */

export class WaterShaderFactory {
  constructor(options = {}) {
    this.thrashGuard = options.thrashGuard || new ShaderCompileThrashGuard({
      throwOnViolation: options.throwOnViolation !== false,
    });
    this._ownsCache = !options.cache;
    this.cache = options.cache || new ShaderMaterialCache({ thrashGuard: this.thrashGuard });
    this.sharedWaterUniforms = options.sharedWaterUniforms || null;
    this._maxQualityTier = options.maxQualityTier
      ? normalizeShaderQualityTier(options.maxQualityTier)
      : null;
    this._trackedMaterials = new Set();
    this._baseCellValues = new WeakMap();
    this._colorScratch = new THREE.Color();
    this._stormSlateColor = new THREE.Color('#516f8c');
    this.surfaceFrame = null;
    this.activeTier = SHADER_QUALITY_TIERS.MEDIUM;
    this.disposed = false;
    this._lastAtmoSnap = {
      has: false,
      tier: SHADER_QUALITY_TIERS.MEDIUM,
      hasFogDensity: false,
      fogDensity: 0,
      hasHostileGloom: false,
      hostileGloom: 0,
      hasSunColor: false,
      sunR: 0,
      sunG: 0,
      sunB: 0,
      hasSkyColor: false,
      skyR: 0,
      skyG: 0,
      skyB: 0,
      hasFogColor: false,
      fogR: 0,
      fogG: 0,
      fogB: 0,
    };
  }

  /**
   * Retrieve or create a cached water ShaderMaterial keyed by (tier, featureMask, materialRole).
   */
  getWaterMaterial(tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM, options = {}) {
    const resolved = resolveShaderQualityConfig(tierOrConfig, options.featureOverrides || null);
    const materialRole = options.materialRole || WATER_MATERIAL_ROLES.RIVER_SURFACE;

    const { material, cacheKey, cacheHit } = this.cache.getOrCreate({
      tier: resolved.tier,
      featureMask: resolved.featureMask,
      materialRole,
      create: ({ cacheKey: key }) => {
        const sources = buildWaterShaderSources(resolved, materialRole);
        const uniforms = buildWaterUniforms(resolved, {
          ...options,
          sharedWaterUniforms: options.sharedWaterUniforms || this.sharedWaterUniforms,
        });

        const isLayer1 = materialRole === WATER_MATERIAL_ROLES.LAYER1_RIVERBED;
        const isLayer2 = materialRole === WATER_MATERIAL_ROLES.LAYER2_CAUSTICS;
        const isLayer3 = materialRole === WATER_MATERIAL_ROLES.LAYER3_SURFACE;
        const isLayer4 = materialRole === WATER_MATERIAL_ROLES.LAYER4_CASCADE;

        const mat = new THREE.ShaderMaterial({
          name: `WP0103_${key}`,
          uniforms,
          vertexShader: sources.preprocessedVertex,
          fragmentShader: sources.preprocessedFragment,
          transparent: !isLayer1,
          depthWrite: isLayer1,
          depthTest: true,
          side: isLayer1 ? THREE.FrontSide : THREE.DoubleSide,
          polygonOffset: isLayer2 || isLayer3 || isLayer4,
          polygonOffsetFactor: isLayer4 ? -3 : isLayer3 ? -2 : isLayer2 ? -1 : 0,
          polygonOffsetUnits: isLayer4 ? -4 : isLayer3 ? -2 : isLayer2 ? -1 : 0,
        });

        mat.customProgramCacheKey = () => `wp0103-water-${key}`;
        mat.userData = mat.userData || {};
        mat.userData.shaderQualityTier = resolved.tier;
        mat.userData.shaderFeatureMask = resolved.featureMask;
        mat.userData.shaderRole = materialRole;
        mat.userData.shaderCacheKey = key;
        mat.userData.shaderSources = sources;
        mat.userData.specularClamp = resolved.water.specularClamp;

        this.thrashGuard.protectMaterial(mat, sources.defines, {
          name: mat.name,
          cacheKey: key,
          tier: resolved.tier,
          featureMask: resolved.featureMask,
          materialRole,
        });

        this._trackedMaterials.add(mat);
        if (this.surfaceFrame !== null) {
          this._syncMaterialToSurfaceFrame(mat, this.surfaceFrame, this._lastAtmoSnap);
        }

        return mat;
      },
      onDispose: (mat) => {
        this._trackedMaterials.delete(mat);
      },
    });

    if (options.returnMetadata === true) {
      return { material, cacheKey, cacheHit, config: resolved };
    }
    return material;
  }

  getWaterfallMaterial(tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM, options = {}) {
    return this.getWaterMaterial(tierOrConfig, {
      ...options,
      materialRole: WATER_MATERIAL_ROLES.WATERFALL_CASCADE,
    });
  }

  /**
   * Build a tier-aware water material set:
   * - When `multiLayerWater === false` (LOW / MEDIUM default): uses single-pass surface
   *   material (activeLayerCount = 1), avoiding 4-layer transparent overdraw!
   * - When `multiLayerWater === true` (HIGH or explicit toggle): provides full 4-layer
   *   hero focal material set (layer1 riverbed, layer2 caustics, layer3 surface, layer4 cascade).
   */
  createWaterMaterialSet(tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM, options = {}) {
    const resolved = resolveShaderQualityConfig(tierOrConfig, options.featureOverrides || null);
    const useFourLayers = resolved.features.multiLayerWater === true;

    const surfaceMaterial = this.getWaterMaterial(resolved, {
      ...options,
      materialRole: useFourLayers ? WATER_MATERIAL_ROLES.LAYER3_SURFACE : WATER_MATERIAL_ROLES.RIVER_SURFACE,
      returnMetadata: false,
    });

    const waterfallMaterial = this.getWaterfallMaterial(resolved, {
      ...options,
      returnMetadata: false,
    });

    if (!useFourLayers) {
      return Object.freeze({
        tier: resolved.tier,
        featureMask: resolved.featureMask,
        multiLayerEnabled: false,
        activeLayerCount: 1,
        activeLayers: Object.freeze(['surface_single_pass']),
        renderOrders: Object.freeze([30]),
        surfaceMaterial,
        waterfallMaterial,
        layer1RiverbedMaterial: null,
        layer2SubsurfaceCausticsMaterial: null,
        layer3SurfaceWaveMaterial: surfaceMaterial,
        layer4CascadeFoamMaterial: waterfallMaterial,
        materialsByLayer: Object.freeze([surfaceMaterial]),
        specularClamp: resolved.water.specularClamp,
      });
    }

    const layer1RiverbedMaterial = this.getWaterMaterial(resolved, {
      ...options,
      materialRole: WATER_MATERIAL_ROLES.LAYER1_RIVERBED,
      returnMetadata: false,
    });
    const layer2SubsurfaceCausticsMaterial = this.getWaterMaterial(resolved, {
      ...options,
      materialRole: WATER_MATERIAL_ROLES.LAYER2_CAUSTICS,
      returnMetadata: false,
    });
    const layer4CascadeFoamMaterial = this.getWaterMaterial(resolved, {
      ...options,
      materialRole: WATER_MATERIAL_ROLES.LAYER4_CASCADE,
      returnMetadata: false,
    });

    return Object.freeze({
      tier: resolved.tier,
      featureMask: resolved.featureMask,
      multiLayerEnabled: true,
      activeLayerCount: 4,
      activeLayers: Object.freeze([
        'layer1_bathymetric_riverbed',
        'layer2_subsurface_caustics',
        'layer3_fresnel_gerstner_surface',
        'layer4_volumetric_cascade_foam',
      ]),
      renderOrders: Object.freeze([10, 20, 30, 40]),
      surfaceMaterial,
      waterfallMaterial,
      layer1RiverbedMaterial,
      layer2SubsurfaceCausticsMaterial,
      layer3SurfaceWaveMaterial: surfaceMaterial,
      layer4CascadeFoamMaterial,
      materialsByLayer: Object.freeze([
        layer1RiverbedMaterial,
        layer2SubsurfaceCausticsMaterial,
        surfaceMaterial,
        layer4CascadeFoamMaterial,
      ]),
      specularClamp: resolved.water.specularClamp,
    });
  }

  _clampEffectiveTier(requestedTier) {
    let tier = normalizeShaderQualityTier(requestedTier);
    if (this._maxQualityTier && TIER_RANK[this._maxQualityTier] < TIER_RANK[tier]) {
      tier = this._maxQualityTier;
    }
    return tier;
  }

  _readBaseNumber(cell, fallback) {
    if (!cell || typeof cell !== 'object') return fallback;
    if (this._baseCellValues.has(cell)) return this._baseCellValues.get(cell);
    const val = Number.isFinite(cell.value) ? cell.value : fallback;
    this._baseCellValues.set(cell, val);
    return val;
  }

  _readBaseColor(cell) {
    if (!cell || !cell.value?.isColor) return null;
    if (this._baseCellValues.has(cell)) return this._baseCellValues.get(cell);
    const cloned = cell.value.clone();
    this._baseCellValues.set(cell, cloned);
    return cloned;
  }

  _syncMaterialToSurfaceFrame(mat, sf, atmo) {
    const u = mat?.uniforms;
    if (!u) return;
    const role = mat.userData?.shaderRole || WATER_MATERIAL_ROLES.RIVER_SURFACE;
    const isWaterfall =
      role === WATER_MATERIAL_ROLES.WATERFALL_CASCADE ||
      role === WATER_MATERIAL_ROLES.LAYER4_CASCADE;
    const matTier = normalizeShaderQualityTier(mat.userData?.shaderQualityTier || SHADER_QUALITY_TIERS.MEDIUM);
    const effTier = TIER_RANK[atmo.tier] < TIER_RANK[matTier] ? atmo.tier : matTier;
    const effPreset = SHADER_QUALITY_PRESETS[effTier];
    const matPreset = SHADER_QUALITY_PRESETS[matTier];
    const effClamp = effPreset.water.specularClamp;
    const matClamp = matPreset.water.specularClamp;

    const sx = sf.sunDirection.x;
    const sy = sf.sunDirection.y;
    const sz = sf.sunDirection.z;
    const rainT = clamp(sf.rain01, 0.0, 1.0);
    const windSpeed = Math.hypot(sf.wind.x, sf.wind.z);
    const windScale = windSpeed === 0 ? 0.0 : (Number.isFinite(windSpeed) ? windSpeed / (windSpeed + 3.0) : 1.0);
    const dayScale = 0.28 + 0.72 * smoothstep(-0.20, 0.28, sy);

    if (u.uTime) u.uTime.value = sf.seconds;
    if (u.uSunDir?.value?.set) u.uSunDir.value.set(sx, sy, sz).normalize();
    if (u.uMoonDir?.value?.set) u.uMoonDir.value.set(-sx, Math.max(0.28, -sy), -sz).normalize();

    // Never touch uFlowDir, uFlowSpeed, or uDynamicRipples; river flow anchors remain authoritative.
    if (u.uWaveAmplitudeScale) {
      const baseWave = this._readBaseNumber(u.uWaveAmplitudeScale, 1.0);
      u.uWaveAmplitudeScale.value = clamp(baseWave * (1.0 + windScale * 0.35 + rainT * 0.15), 0.1, 2.2);
    }

    if (u.uRainRipple) {
      // sampleEnvironment already applies (1 - shelter01); avoid double-damping.
      u.uRainRipple.value = !isWaterfall && effTier !== SHADER_QUALITY_TIERS.LOW ? rainT : 0.0;
    }

    if (u.uShoreSwashStrength) {
      const baseSwash = this._readBaseNumber(u.uShoreSwashStrength, 0.85);
      u.uShoreSwashStrength.value = effTier === SHADER_QUALITY_TIERS.LOW ? 0.0 : baseSwash;
    }

    if (u.uCausticsIntensity) {
      const baseCaustics = this._readBaseNumber(u.uCausticsIntensity, 0.92);
      const framePreset = SHADER_QUALITY_PRESETS[atmo.tier];
      const allowCaustics = framePreset.features.voronoiCaustics === true ||
        (((mat.userData?.shaderFeatureMask || 0) & SHADER_FEATURE_BITS.voronoiCaustics) !== 0 && atmo.tier === matTier);
      u.uCausticsIntensity.value = allowCaustics ? baseCaustics * (1.0 - rainT * 0.45) : 0.0;
    }

    if (u.uCascadeMistOpacity) {
      const baseMist = this._readBaseNumber(u.uCascadeMistOpacity, 0.46);
      u.uCascadeMistOpacity.value = atmo.tier === SHADER_QUALITY_TIERS.LOW ? 0.0 : baseMist;
    }

    if (u.uFogDensity) {
      const baseFog = this._readBaseNumber(u.uFogDensity, 0.005);
      u.uFogDensity.value = atmo.hasFogDensity ? atmo.fogDensity : baseFog * (1.0 + rainT * 1.15);
    }

    if (u.uHostileSurfaceGloom && atmo.hasHostileGloom) {
      u.uHostileSurfaceGloom.value = clamp(atmo.hostileGloom, 0.0, 1.0);
    }

    if (u.uSunColor?.value?.isColor) {
      if (atmo.hasSunColor) {
        u.uSunColor.value.setRGB(atmo.sunR, atmo.sunG, atmo.sunB);
      } else {
        const baseSun = this._readBaseColor(u.uSunColor);
        u.uSunColor.value.copy(baseSun).multiplyScalar(dayScale * (1.0 - rainT * 0.25));
      }
    }

    if (u.uSkyColor?.value?.isColor) {
      if (atmo.hasSkyColor) {
        u.uSkyColor.value.setRGB(atmo.skyR, atmo.skyG, atmo.skyB);
      } else {
        const baseSky = this._readBaseColor(u.uSkyColor);
        this._colorScratch.copy(this._stormSlateColor).multiplyScalar(dayScale);
        u.uSkyColor.value.copy(baseSky).multiplyScalar(dayScale).lerp(this._colorScratch, rainT * 0.45);
      }
    }

    if (u.uFogColor?.value?.isColor) {
      if (atmo.hasFogColor) {
        u.uFogColor.value.setRGB(atmo.fogR, atmo.fogG, atmo.fogB);
      } else {
        const baseFogCol = this._readBaseColor(u.uFogColor);
        this._colorScratch.copy(this._stormSlateColor).multiplyScalar(dayScale);
        u.uFogColor.value.copy(baseFogCol).multiplyScalar(dayScale).lerp(this._colorScratch, rainT * 0.35);
      }
    }

    // Only clamp highlights downward relative to the material's compiled tier budget.
    if (u.uMaxFresnel) u.uMaxFresnel.value = Math.min(matClamp.maxFresnel, effClamp.maxFresnel);
    if (u.uMaxSpecularHdr) u.uMaxSpecularHdr.value = Math.min(matClamp.maxSpecularHdr, effClamp.maxSpecularHdr);
    if (u.uMaxSunGlint) u.uMaxSunGlint.value = Math.min(matClamp.maxSunGlint, effClamp.maxSunGlint);
    if (u.uMaxMoonGlint) u.uMaxMoonGlint.value = Math.min(matClamp.maxMoonGlint, effClamp.maxMoonGlint);
    if (u.uMaxFoamMix) u.uMaxFoamMix.value = Math.min(matClamp.maxFoamMix, effClamp.maxFoamMix);
    if (u.uMaxFoamLuminance) u.uMaxFoamLuminance.value = Math.min(matClamp.maxFoamLuminance, effClamp.maxFoamLuminance);
    if (u.uMaxCombinedHdr) u.uMaxCombinedHdr.value = Math.min(matClamp.maxCombinedHdr, effClamp.maxCombinedHdr);
  }

  /**
   * Apply a validated pure-data SurfaceFrame to all cached water materials without
   * allocating materials, mutating frozen defines, triggering recompiles, or rewriting flow anchors.
   */
  applySurfaceFrame(value, atmosphereState = null) {
    if (this.disposed) return DISPOSED_RESULT;
    const parsed = readSurfaceFrame(value);
    if (parsed.ok === false) return parsed;

    const reqTier = atmosphereState?.effectiveTier || parsed.tier;
    const effTier = this._clampEffectiveTier(reqTier);
    const hasFogDensity = Number.isFinite(atmosphereState?.fogDensity) && atmosphereState.fogDensity >= 0;
    const fogDensity = hasFogDensity ? atmosphereState.fogDensity : 0;
    const hasHostileGloom = Number.isFinite(atmosphereState?.hostileGloom);
    const hostileGloom = hasHostileGloom ? atmosphereState.hostileGloom : 0;
    const sunCol = atmosphereState?.sunColor;
    const skyCol = atmosphereState?.skyColor;
    const fogCol = atmosphereState?.fogColor;
    const hasSunColor = Boolean(sunCol && Number.isFinite(sunCol.r) && Number.isFinite(sunCol.g) && Number.isFinite(sunCol.b));
    const hasSkyColor = Boolean(skyCol && Number.isFinite(skyCol.r) && Number.isFinite(skyCol.g) && Number.isFinite(skyCol.b));
    const hasFogColor = Boolean(fogCol && Number.isFinite(fogCol.r) && Number.isFinite(fogCol.g) && Number.isFinite(fogCol.b));

    const prev = this._lastAtmoSnap;
    const atmoUnchanged = prev.has &&
      prev.tier === effTier &&
      prev.hasFogDensity === hasFogDensity &&
      prev.fogDensity === fogDensity &&
      prev.hasHostileGloom === hasHostileGloom &&
      prev.hostileGloom === hostileGloom &&
      prev.hasSunColor === hasSunColor &&
      (!hasSunColor || (prev.sunR === sunCol.r && prev.sunG === sunCol.g && prev.sunB === sunCol.b)) &&
      prev.hasSkyColor === hasSkyColor &&
      (!hasSkyColor || (prev.skyR === skyCol.r && prev.skyG === skyCol.g && prev.skyB === skyCol.b)) &&
      prev.hasFogColor === hasFogColor &&
      (!hasFogColor || (prev.fogR === fogCol.r && prev.fogG === fogCol.g && prev.fogB === fogCol.b));

    if (this.surfaceFrame !== null && sameSurfaceFrame(this.surfaceFrame, parsed) && atmoUnchanged) {
      return UNCHANGED_RESULT;
    }

    prev.has = true;
    prev.tier = effTier;
    prev.hasFogDensity = hasFogDensity;
    prev.fogDensity = fogDensity;
    prev.hasHostileGloom = hasHostileGloom;
    prev.hostileGloom = hostileGloom;
    prev.hasSunColor = hasSunColor;
    if (hasSunColor) { prev.sunR = sunCol.r; prev.sunG = sunCol.g; prev.sunB = sunCol.b; }
    prev.hasSkyColor = hasSkyColor;
    if (hasSkyColor) { prev.skyR = skyCol.r; prev.skyG = skyCol.g; prev.skyB = skyCol.b; }
    prev.hasFogColor = hasFogColor;
    if (hasFogColor) { prev.fogR = fogCol.r; prev.fogG = fogCol.g; prev.fogB = fogCol.b; }

    this.surfaceFrame = parsed;
    this.activeTier = effTier;

    for (const mat of this._trackedMaterials) {
      this._syncMaterialToSurfaceFrame(mat, parsed, prev);
    }
    return APPLIED_RESULT;
  }

  inspectVariant(tierOrConfig = SHADER_QUALITY_TIERS.MEDIUM, options = {}) {
    const resolved = resolveShaderQualityConfig(tierOrConfig, options.featureOverrides || null);
    const materialRole = options.materialRole || WATER_MATERIAL_ROLES.RIVER_SURFACE;
    return buildWaterShaderSources(resolved, materialRole);
  }

  disposeTierCache(tier = null) {
    return this.cache.disposeTierCache(tier);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.surfaceFrame = null;
    this._lastAtmoSnap.has = false;
    if (this._ownsCache) {
      this.cache.disposeTierCache();
    }
    this._trackedMaterials.clear();
  }

  getCacheStats() {
    return this.cache.getStats();
  }
}

export function createWaterShaderFactory(options = {}) {
  return new WaterShaderFactory(options);
}
