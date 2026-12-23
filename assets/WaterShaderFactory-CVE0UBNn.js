var I=Object.defineProperty;var g=(m,o)=>I(m,"name",{value:o,configurable:!0});import{q as y,J as H,ad as P,i as O,V as _,a0 as b,a1 as k}from"./vendor-three-i4sFpK11.js";import{a as B,b as U,n as E,S,r as D,c as W,d as V,e as Y,f as j}from"./ShaderQuality-CWtXtM9m.js";import{r as X,s as Q}from"./FixtureWaterMaterial-GI05TrdZ.js";const K=Object.freeze({ok:!1,reason:"disposed"}),J=Object.freeze({ok:!0,applied:!0}),q=Object.freeze({ok:!0,applied:!1}),w=Object.freeze({LOW:0,MEDIUM:1,HIGH:2}),u=Object.freeze({RIVER_SURFACE:"water_river_surface",WATERFALL_CASCADE:"water_waterfall_cascade",LAYER1_RIVERBED:"water_layer1_riverbed",LAYER2_CAUSTICS:"water_layer2_caustics",LAYER3_SURFACE:"water_layer3_surface",LAYER4_CASCADE:"water_layer4_cascade"}),G=8,Z=`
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
`,$=`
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
`,ee=`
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
`,ae=`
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
`;function R(m,o,t){return m<o?o:m>t?t:m}g(R,"clamp");function oe(m,o,t){const e=R((t-m)/Math.max(o-m,1e-6),0,1);return e*e*(3-2*e)}g(oe,"smoothstep");function te(m,o=u.RIVER_SURFACE){const t=D(m),e={};t.tier===S.LOW?(e.WATER_SIMPLIFIED_STYLIZED=1,e.WATER_CLAMPED_SPECULAR=1):(e.WATER_BOUNDED_SURFACE=1,e.WATER_CLAMPED_SPECULAR=1,e.WATER_DEPTH_ABSORPTION=1,t.water.enableShorelineFoam&&(e.WATER_SHORELINE_FOAM=1),t.water.enableCapillaryNormals&&(e.WATER_CAPILLARY_NORMALS=1),t.water.enableDynamicRipples&&(e.WATER_DYNAMIC_RIPPLES=1,e.WATER_MAX_DYNAMIC_RIPPLES=t.water.maxDynamicRipples),t.water.enableAnisotropicGGX&&t.tier===S.HIGH&&(e.WATER_ANISOTROPIC_GGX=1));const i=o===u.WATERFALL_CASCADE||o===u.LAYER4_CASCADE?{...t.features,voronoiCaustics:!1}:t.features;return j(t.tier,i,e)}g(te,"buildWaterDefines");function re(m,o={}){const t=D(m),e=t.water.specularClamp,a=t.effects.waterfall,i=o.sharedWaterUniforms||{};return{uTime:i.uTime||{value:0},uShallowColor:i.uWaterShallowColor||{value:new y(o.shallowColor||"#4fb8b0")},uMidColor:i.uWaterMidColor||{value:new y(o.midColor||"#1f7a8c")},uDeepColor:i.uWaterDeepColor||{value:new y(o.deepColor||"#0d3b56")},uFoamColor:i.uWaterFoamColor||{value:new y(o.foamColor||"#dff2f8")},uSunColor:{value:new y(o.sunColor||"#fff2dc")},uSkyColor:{value:new y(o.skyColor||"#9acae8")},uSunDir:{value:o.sunDirection?o.sunDirection.clone().normalize():new _(.54,.64,.55).normalize()},uMoonDir:i.uMoonDir||{value:new _(-.42,.54,-.73).normalize()},uMoonColor:i.uMoonColor||{value:new y("#cadcff")},uFlowDir:i.uWaterFlowDir||{value:new k(.06,.998).normalize()},uFlowSpeed:i.uWaterFlowSpeed||{value:o.flowSpeed??1.15},uWaveAmplitudeScale:i.uWaveAmplitudeScale||{value:o.waveAmplitudeScale??1},uOpacity:{value:o.opacity??.84},uFogColor:{value:new y(o.fogColor||"#324552")},uFogDensity:{value:o.fogDensity??.005},uHostileSurfaceGloom:{value:0},uSnowAccumulation:{value:0},uFrostRimIntensity:{value:0},uMaxFresnel:{value:e.maxFresnel},uFresnelPower:{value:e.fresnelPower},uMaxSpecularHdr:{value:e.maxSpecularHdr},uMaxSunGlint:{value:e.maxSunGlint},uMaxMoonGlint:{value:e.maxMoonGlint},uMaxFoamMix:{value:e.maxFoamMix},uMaxFoamLuminance:{value:e.maxFoamLuminance},uMaxCombinedHdr:{value:e.maxCombinedHdr},uGrazingBandDampStart:{value:e.grazingBandDampStart},uGrazingBandDampEnd:{value:e.grazingBandDampEnd},uBeerExtinction:i.uBeerExtinction||{value:new _(1.42,.54,.33)},uShallowClarityDepthM:i.uShallowClarityDepthM||{value:1.2},uShoreFoamDepthThresholdM:i.uShoreFoamDepthThresholdM||{value:.38},uShoreSwashStrength:{value:Math.min(o.shoreSwashStrength??.85,1)},uRainRipple:{value:0},uDynamicRipples:i.uDynamicRipples||{value:Array.from({length:G},()=>new b(0,0,-1e4,0))},uDynamicRippleParams:i.uDynamicRippleParams||{value:Array.from({length:G},()=>new b(2.35,7.5,0,0))},uCausticsIntensity:i.uCausticsIntensity||{value:.92},uCausticsScrollSpeed:i.uCausticsScrollSpeed||{value:1.05},uCausticsFadeStartM:{value:t.water.causticsFadeStartM},uCausticsFadeEndM:{value:t.water.causticsFadeEndM},uCausticsMaxDepthM:{value:t.water.causticsMaxDepthM},uWaterfallMaxFoamMix:{value:a.maxFoamMix},uWaterfallMaxFoamLuminance:{value:a.maxFoamLuminance},uCascadeMistOpacity:i.uCascadeMistOpacity||{value:.46}}}g(re,"buildWaterUniforms");function N(m,o=u.RIVER_SURFACE){const t=D(m),e=te(t,o),a=o===u.WATERFALL_CASCADE||o===u.LAYER4_CASCADE,i=a?ee:Z,p=a?ae:$,f=Y(i,p,e);return Object.freeze({tier:t.tier,featureMask:t.featureMask,materialRole:o,defines:e,vertexTemplate:i,fragmentTemplate:p,preprocessedVertex:f.preprocessedVertex,preprocessedFragment:f.preprocessedFragment,metrics:f})}g(N,"buildWaterShaderSources");const L=class L{constructor(o={}){this.thrashGuard=o.thrashGuard||new B({throwOnViolation:o.throwOnViolation!==!1}),this._ownsCache=!o.cache,this.cache=o.cache||new U({thrashGuard:this.thrashGuard}),this.sharedWaterUniforms=o.sharedWaterUniforms||null,this._maxQualityTier=o.maxQualityTier?E(o.maxQualityTier):null,this._trackedMaterials=new Set,this._baseCellValues=new WeakMap,this._colorScratch=new y,this._stormSlateColor=new y("#516f8c"),this.surfaceFrame=null,this.activeTier=S.MEDIUM,this.disposed=!1,this._lastAtmoSnap={has:!1,tier:S.MEDIUM,hasFogDensity:!1,fogDensity:0,hasHostileGloom:!1,hostileGloom:0,hasSunColor:!1,sunR:0,sunG:0,sunB:0,hasSkyColor:!1,skyR:0,skyG:0,skyB:0,hasFogColor:!1,fogR:0,fogG:0,fogB:0}}getWaterMaterial(o=S.MEDIUM,t={}){const e=D(o,t.featureOverrides||null),a=t.materialRole||u.RIVER_SURFACE,{material:i,cacheKey:p,cacheHit:f}=this.cache.getOrCreate({tier:e.tier,featureMask:e.featureMask,materialRole:a,create:g(({cacheKey:c})=>{const v=N(e,a),h=re(e,{...t,sharedWaterUniforms:t.sharedWaterUniforms||this.sharedWaterUniforms}),l=a===u.LAYER1_RIVERBED,s=a===u.LAYER2_CAUSTICS,M=a===u.LAYER3_SURFACE,C=a===u.LAYER4_CASCADE,n=new H({name:`WP0103_${c}`,uniforms:h,vertexShader:v.preprocessedVertex,fragmentShader:v.preprocessedFragment,transparent:!l,depthWrite:l,depthTest:!0,side:l?P:O,polygonOffset:s||M||C,polygonOffsetFactor:C?-3:M?-2:s?-1:0,polygonOffsetUnits:C?-4:M?-2:s?-1:0});return n.customProgramCacheKey=()=>`wp0103-water-${c}`,n.userData=n.userData||{},n.userData.shaderQualityTier=e.tier,n.userData.shaderFeatureMask=e.featureMask,n.userData.shaderRole=a,n.userData.shaderCacheKey=c,n.userData.shaderSources=v,n.userData.specularClamp=e.water.specularClamp,this.thrashGuard.protectMaterial(n,v.defines,{name:n.name,cacheKey:c,tier:e.tier,featureMask:e.featureMask,materialRole:a}),this._trackedMaterials.add(n),this.surfaceFrame!==null&&this._syncMaterialToSurfaceFrame(n,this.surfaceFrame,this._lastAtmoSnap),n},"create"),onDispose:g(c=>{this._trackedMaterials.delete(c)},"onDispose")});return t.returnMetadata===!0?{material:i,cacheKey:p,cacheHit:f,config:e}:i}getWaterfallMaterial(o=S.MEDIUM,t={}){return this.getWaterMaterial(o,{...t,materialRole:u.WATERFALL_CASCADE})}createWaterMaterialSet(o=S.MEDIUM,t={}){const e=D(o,t.featureOverrides||null),a=e.features.multiLayerWater===!0,i=this.getWaterMaterial(e,{...t,materialRole:a?u.LAYER3_SURFACE:u.RIVER_SURFACE,returnMetadata:!1}),p=this.getWaterfallMaterial(e,{...t,returnMetadata:!1});if(!a)return Object.freeze({tier:e.tier,featureMask:e.featureMask,multiLayerEnabled:!1,activeLayerCount:1,activeLayers:Object.freeze(["surface_single_pass"]),renderOrders:Object.freeze([30]),surfaceMaterial:i,waterfallMaterial:p,layer1RiverbedMaterial:null,layer2SubsurfaceCausticsMaterial:null,layer3SurfaceWaveMaterial:i,layer4CascadeFoamMaterial:p,materialsByLayer:Object.freeze([i]),specularClamp:e.water.specularClamp});const f=this.getWaterMaterial(e,{...t,materialRole:u.LAYER1_RIVERBED,returnMetadata:!1}),c=this.getWaterMaterial(e,{...t,materialRole:u.LAYER2_CAUSTICS,returnMetadata:!1}),v=this.getWaterMaterial(e,{...t,materialRole:u.LAYER4_CASCADE,returnMetadata:!1});return Object.freeze({tier:e.tier,featureMask:e.featureMask,multiLayerEnabled:!0,activeLayerCount:4,activeLayers:Object.freeze(["layer1_bathymetric_riverbed","layer2_subsurface_caustics","layer3_fresnel_gerstner_surface","layer4_volumetric_cascade_foam"]),renderOrders:Object.freeze([10,20,30,40]),surfaceMaterial:i,waterfallMaterial:p,layer1RiverbedMaterial:f,layer2SubsurfaceCausticsMaterial:c,layer3SurfaceWaveMaterial:i,layer4CascadeFoamMaterial:v,materialsByLayer:Object.freeze([f,c,i,v]),specularClamp:e.water.specularClamp})}_clampEffectiveTier(o){let t=E(o);return this._maxQualityTier&&w[this._maxQualityTier]<w[t]&&(t=this._maxQualityTier),t}_readBaseNumber(o,t){if(!o||typeof o!="object")return t;if(this._baseCellValues.has(o))return this._baseCellValues.get(o);const e=Number.isFinite(o.value)?o.value:t;return this._baseCellValues.set(o,e),e}_readBaseColor(o){if(!o||!o.value?.isColor)return null;if(this._baseCellValues.has(o))return this._baseCellValues.get(o);const t=o.value.clone();return this._baseCellValues.set(o,t),t}_syncMaterialToSurfaceFrame(o,t,e){const a=o?.uniforms;if(!a)return;const i=o.userData?.shaderRole||u.RIVER_SURFACE,p=i===u.WATERFALL_CASCADE||i===u.LAYER4_CASCADE,f=E(o.userData?.shaderQualityTier||S.MEDIUM),c=w[e.tier]<w[f]?e.tier:f,v=W[c],h=W[f],l=v.water.specularClamp,s=h.water.specularClamp,M=t.sunDirection.x,C=t.sunDirection.y,n=t.sunDirection.z,r=R(t.rain01,0,1),x=Math.hypot(t.wind.x,t.wind.z),A=x===0?0:Number.isFinite(x)?x/(x+3):1,F=.28+.72*oe(-.2,.28,C);if(a.uTime&&(a.uTime.value=t.seconds),a.uSunDir?.value?.set&&a.uSunDir.value.set(M,C,n).normalize(),a.uMoonDir?.value?.set&&a.uMoonDir.value.set(-M,Math.max(.28,-C),-n).normalize(),a.uWaveAmplitudeScale){const d=this._readBaseNumber(a.uWaveAmplitudeScale,1);a.uWaveAmplitudeScale.value=R(d*(1+A*.35+r*.15),.1,2.2)}if(a.uRainRipple&&(a.uRainRipple.value=!p&&c!==S.LOW?r:0),a.uShoreSwashStrength){const d=this._readBaseNumber(a.uShoreSwashStrength,.85);a.uShoreSwashStrength.value=c===S.LOW?0:d}if(a.uCausticsIntensity){const d=this._readBaseNumber(a.uCausticsIntensity,.92),z=W[e.tier].features.voronoiCaustics===!0||((o.userData?.shaderFeatureMask||0)&V.voronoiCaustics)!==0&&e.tier===f;a.uCausticsIntensity.value=z?d*(1-r*.45):0}if(a.uCascadeMistOpacity){const d=this._readBaseNumber(a.uCascadeMistOpacity,.46);a.uCascadeMistOpacity.value=e.tier===S.LOW?0:d}if(a.uFogDensity){const d=this._readBaseNumber(a.uFogDensity,.005);a.uFogDensity.value=e.hasFogDensity?e.fogDensity:d*(1+r*1.15)}if(a.uHostileSurfaceGloom&&e.hasHostileGloom&&(a.uHostileSurfaceGloom.value=R(e.hostileGloom,0,1)),a.uSunColor?.value?.isColor)if(e.hasSunColor)a.uSunColor.value.setRGB(e.sunR,e.sunG,e.sunB);else{const d=this._readBaseColor(a.uSunColor);a.uSunColor.value.copy(d).multiplyScalar(F*(1-r*.25))}if(a.uSkyColor?.value?.isColor)if(e.hasSkyColor)a.uSkyColor.value.setRGB(e.skyR,e.skyG,e.skyB);else{const d=this._readBaseColor(a.uSkyColor);this._colorScratch.copy(this._stormSlateColor).multiplyScalar(F),a.uSkyColor.value.copy(d).multiplyScalar(F).lerp(this._colorScratch,r*.45)}if(a.uFogColor?.value?.isColor)if(e.hasFogColor)a.uFogColor.value.setRGB(e.fogR,e.fogG,e.fogB);else{const d=this._readBaseColor(a.uFogColor);this._colorScratch.copy(this._stormSlateColor).multiplyScalar(F),a.uFogColor.value.copy(d).multiplyScalar(F).lerp(this._colorScratch,r*.35)}a.uMaxFresnel&&(a.uMaxFresnel.value=Math.min(s.maxFresnel,l.maxFresnel)),a.uMaxSpecularHdr&&(a.uMaxSpecularHdr.value=Math.min(s.maxSpecularHdr,l.maxSpecularHdr)),a.uMaxSunGlint&&(a.uMaxSunGlint.value=Math.min(s.maxSunGlint,l.maxSunGlint)),a.uMaxMoonGlint&&(a.uMaxMoonGlint.value=Math.min(s.maxMoonGlint,l.maxMoonGlint)),a.uMaxFoamMix&&(a.uMaxFoamMix.value=Math.min(s.maxFoamMix,l.maxFoamMix)),a.uMaxFoamLuminance&&(a.uMaxFoamLuminance.value=Math.min(s.maxFoamLuminance,l.maxFoamLuminance)),a.uMaxCombinedHdr&&(a.uMaxCombinedHdr.value=Math.min(s.maxCombinedHdr,l.maxCombinedHdr))}applySurfaceFrame(o,t=null){if(this.disposed)return K;const e=X(o);if(e.ok===!1)return e;const a=t?.effectiveTier||e.tier,i=this._clampEffectiveTier(a),p=Number.isFinite(t?.fogDensity)&&t.fogDensity>=0,f=p?t.fogDensity:0,c=Number.isFinite(t?.hostileGloom),v=c?t.hostileGloom:0,h=t?.sunColor,l=t?.skyColor,s=t?.fogColor,M=!!(h&&Number.isFinite(h.r)&&Number.isFinite(h.g)&&Number.isFinite(h.b)),C=!!(l&&Number.isFinite(l.r)&&Number.isFinite(l.g)&&Number.isFinite(l.b)),n=!!(s&&Number.isFinite(s.r)&&Number.isFinite(s.g)&&Number.isFinite(s.b)),r=this._lastAtmoSnap,x=r.has&&r.tier===i&&r.hasFogDensity===p&&r.fogDensity===f&&r.hasHostileGloom===c&&r.hostileGloom===v&&r.hasSunColor===M&&(!M||r.sunR===h.r&&r.sunG===h.g&&r.sunB===h.b)&&r.hasSkyColor===C&&(!C||r.skyR===l.r&&r.skyG===l.g&&r.skyB===l.b)&&r.hasFogColor===n&&(!n||r.fogR===s.r&&r.fogG===s.g&&r.fogB===s.b);if(this.surfaceFrame!==null&&Q(this.surfaceFrame,e)&&x)return q;r.has=!0,r.tier=i,r.hasFogDensity=p,r.fogDensity=f,r.hasHostileGloom=c,r.hostileGloom=v,r.hasSunColor=M,M&&(r.sunR=h.r,r.sunG=h.g,r.sunB=h.b),r.hasSkyColor=C,C&&(r.skyR=l.r,r.skyG=l.g,r.skyB=l.b),r.hasFogColor=n,n&&(r.fogR=s.r,r.fogG=s.g,r.fogB=s.b),this.surfaceFrame=e,this.activeTier=i;for(const A of this._trackedMaterials)this._syncMaterialToSurfaceFrame(A,e,r);return J}inspectVariant(o=S.MEDIUM,t={}){const e=D(o,t.featureOverrides||null),a=t.materialRole||u.RIVER_SURFACE;return N(e,a)}disposeTierCache(o=null){return this.cache.disposeTierCache(o)}dispose(){this.disposed||(this.disposed=!0,this.surfaceFrame=null,this._lastAtmoSnap.has=!1,this._ownsCache&&this.cache.disposeTierCache(),this._trackedMaterials.clear())}getCacheStats(){return this.cache.getStats()}};g(L,"WaterShaderFactory");let T=L;function ce(m={}){return new T(m)}g(ce,"createWaterShaderFactory");export{u as W,ce as c};
