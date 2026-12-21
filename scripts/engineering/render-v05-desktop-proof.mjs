#!/usr/bin/env node
/**
 * Live v0.5.0 3D Hillside-City + Adaptive Alpine Horizon + Dense Pine Forest
 * Headless Chromium WebGL2 PBR + Restored 1:1 Historical Freeport at Sundown UI Proof Renderer.
 *
 * Strictly zero-window / zero-Dock-bounce macOS privacy compliant (`headless: true`,
 * `chrome-headless-shell`, ANGLE SwiftShader WebGL2).
 *
 * Consumes ONLY real live `v0.5.0` scene exports produced by:
 *   godot --headless --path godot --script res://tests/headless_export_v05_snapshot.gd
 *
 * Usage:
 *   node scripts/engineering/render-v05-desktop-proof.mjs \
 *     [--snapshot-dir scratch/v05_scene_snapshot] \
 *     [--out-dir /Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546]
 */

import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import {
  resolveRepoRoots,
  resolveThreeRoot,
  resolveAssetPath,
  resolvePlaywrightRuntime,
  resolveViewmodelGlbs,
} from './render-desktop-fp-proof.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const DEFAULT_SNAPSHOT_DIR = path.join(REPO_ROOT, 'scratch', 'v05_scene_snapshot');
const DEFAULT_OUT_DIR = '/Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.bin': 'application/octet-stream',
};

function parseCliArgs(argv) {
  const args = {
    snapshotDir: DEFAULT_SNAPSHOT_DIR,
    outDir: DEFAULT_OUT_DIR,
    width: 1920,
    height: 1080,
    onlyShots: null,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const k = argv[i];
    if (k === '--snapshot-dir' && argv[i + 1]) args.snapshotDir = path.resolve(argv[++i]);
    else if (k === '--out-dir' && argv[i + 1]) args.outDir = path.resolve(argv[++i]);
    else if (k === '--width' && argv[i + 1]) args.width = Number(argv[++i]) || 1920;
    else if (k === '--height' && argv[i + 1]) args.height = Number(argv[++i]) || 1080;
    else if (k === '--shots' && argv[i + 1]) args.onlyShots = new Set(argv[++i].split(',').map((s) => s.trim()));
  }
  return args;
}

function makeHeadingDeg(camPos, camTarget) {
  const dx = camTarget[0] - camPos[0];
  const dz = camTarget[2] - camPos[2];
  return Math.round(((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360);
}

// ============================================================================
// Self-Contained v0.5.0 WebGL2 PBR + Historical Freeport UI HTML Application
// ============================================================================
function buildV05Webgl2Html() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>The Seed v0.5.0 - Live 3D Hillside-City WebGL2 PBR Proof</title>
  <link rel="stylesheet" href="/tokens.css" />
  <link rel="stylesheet" href="/freeport-hud-overlay.css" />
  <style>
    /* Crisp 1920x1080 framing refinements preserving 1:1 Historical Freeport tokens & ZERO blur */
    .fp-folio-backdrop.is-with-ots {
      align-items: flex-start;
      padding: 44px 48px 208px;
      background: rgba(5, 16, 22, 0.34);
    }
    .fp-folio-backdrop.is-with-ots .fp-folio-shell {
      max-height: 672px;
      max-width: 1240px;
    }
    .fp-title-column {
      width: 484px;
      padding: 132px 0 54px 104px;
    }
  </style>
  <script type="importmap">
  {
    "imports": {
      "three": "/vendor/three/build/three.module.js",
      "three/addons/": "/vendor/three/examples/jsm/"
    }
  }
  </script>
</head>
<body>
  <div id="proof-viewport">
    <canvas id="proof-canvas"></canvas>
    <div id="freeport-hud" aria-label="Freeport at Sundown HUD"></div>
  </div>

  <script type="module">
    import * as THREE from 'three';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

    // ========================================================================
    // 1. WebGL2 Renderer, PMREM & Shared Astra §6.2 Aerial Perspective Uniforms
    // ========================================================================
    const canvas = document.getElementById('proof-canvas');
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x9fc2de, 1);
    renderer.autoClear = false;

    const uAerial = {
      uAerialEnabled: { value: 1.0 },
      uAerialBeta0: { value: 0.00034 },
      uAerialScaleHeight: { value: 320.0 },
      uAerialNearStart: { value: 185.0 },
      uAerialSunDir: { value: new THREE.Vector3(0.42, 0.48, -0.77).normalize() },
      uAerialAirColor: { value: new THREE.Color().setRGB(0.56, 0.72, 0.89, THREE.SRGBColorSpace) },
      uAerialSunInscatter: { value: new THREE.Color().setRGB(0.99, 0.84, 0.62, THREE.SRGBColorSpace) },
      uDaylight: { value: 1.0 },
      uTime: { value: 2.6 },
    };

    const AERIAL_GLSL_HELPERS = \`
      uniform float uAerialEnabled;
      uniform float uAerialBeta0;
      uniform float uAerialScaleHeight;
      uniform float uAerialNearStart;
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
        return pow(max(c, vec3(0.0)), vec3(2.2));
      }

      vec3 seedApplyUnifiedAerial(vec3 surfCol, vec3 wPos, vec3 wNorm, float snowMask) {
        if (uAerialEnabled < 0.5) return surfCol;
        vec3 delta = wPos - cameraPosition;
        float dist = length(delta);
        float d0 = max(uAerialNearStart, 0.0);
        float dEff = max(dist - d0, 0.0);
        if (dEff <= 0.01 || uAerialBeta0 <= 1e-7) return surfCol;

        float hScale = max(uAerialScaleHeight, 10.0);
        float startT = clamp(d0 / max(dist, 0.001), 0.0, 1.0);
        float h0 = max(mix(cameraPosition.y, wPos.y, startT), -24.0);
        float h1 = max(wPos.y, -24.0);
        float dh = h1 - h0;

        float tauMain = max(uAerialBeta0 * dEff * exp(-h0 / hScale) * seedAerialAvgExp(dh / hScale), 0.0);

        // Low-altitude valley & bay mist sub-layer: high alpine peaks (>260m) break crisply above mist!
        float hVal = max(hScale * 0.28, 18.0);
        float valRamp = smoothstep(d0 + 220.0, d0 + 960.0, dist);
        float peakBreak = 1.0 - smoothstep(140.0, 320.0, h1);
        float tauVal = max(
          uAerialBeta0 * 0.44 * valRamp * peakBreak * dEff * exp(-max(h0, 0.0) / hVal) * seedAerialAvgExp(dh / hVal),
          0.0
        );
        float valleyMist = clamp(1.0 - exp(-tauVal * 1.45), 0.0, 1.0);
        float T = clamp(exp(-(tauMain + tauVal)), 0.0, 1.0);

        vec3 viewDir = delta / max(dist, 0.0001);
        vec3 sunN = normalize(uAerialSunDir);
        float cosTheta = dot(viewDir, sunN);
        float fwdCos = max(cosTheta, 0.0);
        float backCos = max(-cosTheta, 0.0);

        float mieLobe = pow(fwdCos, 5.0) * 0.36 + pow(fwdCos, 1.8) * 0.11;
        float mie = clamp(mieLobe * uDaylight, 0.0, 0.68);
        float highAltT = smoothstep(180.0, 680.0, wPos.y);
        vec3 rayleighCool = uAerialAirColor * vec3(0.88, 0.96, 1.12);
        vec3 baseAir = mix(uAerialAirColor, rayleighCool, clamp(backCos * 0.34 + highAltT * 0.24, 0.0, 0.55));
        vec3 valleyAir = mix(baseAir, baseAir * 1.08 + vec3(0.02, 0.025, 0.03), valleyMist * 0.55);
        vec3 airCol = mix(valleyAir, uAerialSunInscatter, mie);

        // Warm sunlit / cool shadow alpine snow rim contrast on distant peaks
        vec3 litSurf = surfCol;
        if (snowMask > 0.01 && wPos.y > 140.0) {
          vec3 n = (length(wNorm) > 1e-4) ? normalize(wNorm) : vec3(0.0, 1.0, 0.0);
          float ndl = dot(n, sunN);
          float litT = smoothstep(-0.22, 0.68, ndl);
          float altAlp = smoothstep(145.0, 420.0, wPos.y);
          vec3 warmSnow = mix(vec3(1.04, 1.01, 0.95), uAerialSunInscatter * 1.15, 0.28);
          vec3 coolShad = vec3(0.62, 0.76, 0.98);
          vec3 sideTint = mix(coolShad, warmSnow, litT);
          float fres = pow(1.0 - max(dot(n, -viewDir), 0.0), 3.0);
          float rimMask = fres * (0.35 + 0.65 * clamp(cosTheta * 0.5 + 0.5, 0.0, 1.0)) * snowMask * altAlp;
          litSurf = mix(litSurf, litSurf * sideTint, clamp((0.28 + 0.52 * snowMask) * altAlp, 0.0, 0.85));
          litSurf += mix(vec3(0.75, 0.86, 1.0), uAerialSunInscatter, 0.55) * 0.24 * rimMask;
        }
        return mix(airCol, litSurf, T);
      }
    \`;

    function buildEnvMap(ren) {
      const pmrem = new THREE.PMREMGenerator(ren);
      pmrem.compileEquirectangularShader();
      const envScene = new THREE.Scene();
      const skyGeo = new THREE.SphereGeometry(20, 32, 16);
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: \`varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`,
        fragmentShader: \`
          varying vec3 vD;
          void main(){
            vec3 d = normalize(vD);
            vec3 sunD = normalize(vec3(0.42, 0.48, -0.77));
            float up = clamp(d.y, 0.0, 1.0);
            vec3 hor = vec3(0.72, 0.81, 0.90);
            vec3 mid = vec3(0.32, 0.56, 0.82);
            vec3 zen = vec3(0.11, 0.28, 0.56);
            vec3 sky = mix(hor, mid, smoothstep(0.0, 0.28, up));
            sky = mix(sky, zen, smoothstep(0.24, 0.90, up));
            vec3 gnd = mix(vec3(0.36, 0.34, 0.28), vec3(0.12, 0.15, 0.16), clamp(-d.y * 2.5, 0.0, 1.0));
            vec3 col = d.y >= 0.0 ? sky : gnd;
            float sd = max(dot(d, sunD), 0.0);
            col += vec3(1.0, 0.88, 0.68) * (pow(sd, 10.0) * 0.42 + pow(sd, 96.0) * 1.1);
            gl_FragColor = vec4(col, 1.0);
          }
        \`,
      });
      envScene.add(new THREE.Mesh(skyGeo, skyMat));
      const rt = pmrem.fromScene(envScene, 0.04);
      skyGeo.dispose(); skyMat.dispose(); pmrem.dispose();
      return rt.texture;
    }

    const envMap = buildEnvMap(renderer);

    function createAlpineSkyDome() {
      const geo = new THREE.SphereGeometry(420, 48, 28);
      const mat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        fog: false,
        uniforms: {
          uSunDir: uAerial.uAerialSunDir,
          uAirColor: uAerial.uAerialAirColor,
          uSunInscatter: uAerial.uAerialSunInscatter,
        },
        vertexShader: \`varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }\`,
        fragmentShader: \`
          uniform vec3 uSunDir;
          uniform vec3 uAirColor;
          uniform vec3 uSunInscatter;
          varying vec3 vDir;

          float h21(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973)); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
          float vn(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y); }
          float fbmC(vec2 p){ float v=0.0, a=0.52; mat2 r=mat2(0.8,-0.6,0.6,0.8); for(int i=0;i<4;i++){ v+=a*vn(p); p=r*p*2.07+vec2(7.3,11.1); a*=0.48; } return v; }

          void main() {
            vec3 d = normalize(vDir);
            vec3 s = normalize(uSunDir);
            float sunDot = max(dot(d, s), 0.0);

            // Convert linear uniforms cleanly for sky dome rendering (WebGLRenderer outputColorSpace is sRGB on built-ins, raw on ShaderMaterial? No: ShaderMaterial writes linear -> ACES? Let's tonemap!)
            vec3 horBase = mix(uAirColor, uSunInscatter, clamp(pow(sunDot, 2.2) * 0.58 + 0.14, 0.0, 0.78));
            if (d.y < 0.0) {
              vec3 seaDeep = vec3(0.035, 0.11, 0.19);
              vec3 col = mix(horBase * 0.92, seaDeep, pow(clamp(-d.y * 5.0, 0.0, 1.0), 0.65));
              gl_FragColor = vec4(col, 1.0);
              #include <tonemapping_fragment>
              #include <colorspace_fragment>
              return;
            }

            float up = clamp(d.y, 0.0, 1.0);
            vec3 lowSky = mix(horBase, vec3(0.24, 0.44, 0.68), smoothstep(0.0, 0.18, up));
            vec3 midSky = vec3(0.11, 0.27, 0.54);
            vec3 zenSky = vec3(0.045, 0.13, 0.34);
            vec3 sky = mix(lowSky, midSky, smoothstep(0.14, 0.48, up));
            sky = mix(sky, zenSky, smoothstep(0.42, 0.92, up));

            float mie = pow(sunDot, 5.0) * 0.36 + pow(sunDot, 26.0) * 0.52;
            float disc = smoothstep(0.9985, 0.9996, sunDot) * 2.2;
            sky += uSunInscatter * mie + vec3(1.0, 0.94, 0.78) * disc;

            if (d.y > 0.03) {
              vec2 cuv = d.xz / (d.y + 0.22);
              float c1 = fbmC(cuv * 0.52 + vec2(2.1, -1.3));
              float c2 = fbmC(cuv * 1.24 + vec2(-2.7, 3.1));
              float dens = smoothstep(0.48, 0.78, c1 * 0.70 + c2 * 0.30);
              float fade = smoothstep(0.03, 0.16, d.y) * (1.0 - smoothstep(0.50, 0.88, d.y));
              float rim = pow(sunDot, 2.6);
              vec3 cLit = mix(vec3(0.86, 0.88, 0.92), vec3(1.0, 0.86, 0.66), 0.45 + 0.55 * rim);
              vec3 cShd = mix(vec3(0.28, 0.38, 0.52), vec3(0.58, 0.48, 0.42), rim * 0.55);
              sky = mix(sky, mix(cShd, cLit, smoothstep(0.28, 0.74, c2)), dens * fade * 0.76);
            }

            gl_FragColor = vec4(sky, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        \`,
      });
      const m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false;
      m.renderOrder = -1000;
      return m;
    }

    // ========================================================================
    // 2. Faithful v0.5 Shaders (Semantic Terrain, Alpine Horizon, Masonry, Water, GLBs)
    // ========================================================================

    // 2A. v0.5 Semantic Geological-Strata Triplanar PBR Terrain (seed_terrain_triplanar_pbr.gdshader 1:1 port)
    function createTerrainV5Material() {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
        metalness: 0.0,
        fog: false,
      });
      mat.customProgramCacheKey = () => 'seed-v05-semantic-terrain-v1';
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uAerial);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', \`#include <common>
            attribute vec4 aColor4;
            attribute vec4 aCustom0;
            attribute vec4 aCustom1;
            varying vec3 vSeedWorldPos;
            varying vec3 vSeedWorldNormal;
            varying vec4 vVertCol4;
            varying vec4 vCustom0;
            varying vec4 vCustom1;
          \`)
          .replace('#include <project_vertex>', \`
            #include <project_vertex>
            vSeedWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
            vSeedWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
            vVertCol4 = aColor4;
            vCustom0 = aCustom0;
            vCustom1 = aCustom1;
          \`);

        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', \`#include <common>
            \${AERIAL_GLSL_HELPERS}
            varying vec3 vSeedWorldPos;
            varying vec3 vSeedWorldNormal;
            varying vec4 vVertCol4;
            varying vec4 vCustom0;
            varying vec4 vCustom1;

            float tHash21(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973)); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
            float tNoise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(tHash21(i),tHash21(i+vec2(1,0)),u.x), mix(tHash21(i+vec2(0,1)),tHash21(i+vec2(1,1)),u.x), u.y); }
            float tFbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<3;i++){ v+=a*tNoise(p); p=p*2.07+vec2(17.3,11.9); a*=0.5; } return v; }
            float tMicroGrain(vec2 p, float g){ float ig=1.0/max(g,0.0625); return tHash21(floor(p*ig)+vec2(3.7,19.1))*0.62 + tHash21(floor(p*ig*2.0)+vec2(41.2,7.3))*0.38; }

            void decodeLith(int id, out vec3 cl, out vec3 cd, out vec3 cv, out float bedM, out float basW, out float dryR) {
              cl = vec3(0.62, 0.58, 0.50); cd = vec3(0.35, 0.35, 0.33); cv = vec3(0.49, 0.46, 0.40);
              bedM = 2.5; basW = 0.14; dryR = 0.86;
              if (id == 1) { cl=vec3(0.28,0.31,0.35); cd=vec3(0.11,0.13,0.17); cv=vec3(0.20,0.23,0.27); bedM=4.0; basW=0.95; dryR=0.80; }
              else if (id == 2) { cl=vec3(0.56,0.57,0.60); cd=vec3(0.31,0.33,0.38); cv=vec3(0.67,0.66,0.68); bedM=4.8; basW=0.32; dryR=0.84; }
              else if (id == 3) { cl=vec3(0.40,0.42,0.46); cd=vec3(0.19,0.21,0.25); cv=vec3(0.30,0.32,0.32); bedM=1.5; basW=0.48; dryR=0.83; }
              else if (id == 4) { cl=vec3(0.72,0.54,0.34); cd=vec3(0.44,0.27,0.17); cv=vec3(0.63,0.39,0.23); bedM=2.0; basW=0.12; dryR=0.88; }
              else if (id == 5) { cl=vec3(0.52,0.47,0.39); cd=vec3(0.30,0.27,0.22); cv=vec3(0.42,0.38,0.31); bedM=1.5; basW=0.08; dryR=0.89; }
              else if (id == 6) { cl=vec3(0.50,0.48,0.44); cd=vec3(0.26,0.26,0.25); cv=vec3(0.40,0.38,0.35); bedM=1.5; basW=0.42; dryR=0.88; }
              else if (id == 7) { cl=vec3(0.60,0.56,0.49); cd=vec3(0.24,0.26,0.29); cv=vec3(0.45,0.39,0.32); bedM=3.0; basW=0.52; dryR=0.85; }
            }

            float evalCliffWall(vec2 uv, float basW, out float stBand, out float crev, out float fiss, out float bid) {
              // Sweeping organic sedimentary bedding & angular natural geological strata (NOT uniform brick tiles!)
              float bw = (tFbm(vec2(uv.x*0.045, uv.y*0.04)) - 0.5) * 2.4;
              float sy = uv.y + bw;
              float bedIdx = floor(sy * 0.72);
              float bf = fract(sy * 0.72);
              float brnd = tHash21(vec2(bedIdx, 13.7));
              float bSeam = (1.0 - smoothstep(0.015, 0.095, min(bf, 1.0 - bf))) * (0.45 + 0.55 * tNoise(vec2(uv.x * 0.22, bedIdx * 3.1)));

              // Irregular natural rock cleavage blocks (wide organic variance, subtle fracture seams)
              float cw = mix(3.4, 1.5, basW) * (0.75 + 0.50 * brnd);
              float bu = uv.x / cw + tFbm(vec2(uv.x * 0.14, sy * 0.18)) * 0.95;
              float vj = (1.0 - smoothstep(0.012, 0.048, min(fract(bu), 1.0 - fract(bu)))) * 0.42;
              bid = tHash21(vec2(floor(bu) + bedIdx * 0.37, bedIdx * 3.1 + 5.9));

              // Columnar basalt vertical fissures on volcanic cliffs
              float fc = uv.x * 1.15 + (tNoise(vec2(uv.x*0.35, uv.y*0.25)) - 0.5) * 0.55;
              float bfiss = (1.0 - smoothstep(0.012, 0.062, min(fract(fc), 1.0 - fract(fc)))) * (0.15 + 0.85 * basW);
              crev = clamp(max(bSeam * 0.72, vj * 0.55), 0.0, 0.85);
              fiss = clamp(bfiss * 0.65, 0.0, 0.78);
              stBand = brnd * 0.58 + (sin(sy * 1.85 + brnd * 6.283) * 0.5 + 0.5) * 0.42;
              return mix(0.62, 1.0, bid) * 0.58 + tMicroGrain(uv, 0.35)*0.22 - crev*0.30 - fiss*0.24;
            }
          \`)
          .replace('#include <color_fragment>', \`
            #include <color_fragment>
            vec3 wn = normalize(vSeedWorldNormal);
            float camDist = length(cameraPosition - vSeedWorldPos);
            float detailFade = 1.0 - smoothstep(72.0, 480.0, camDist);
            float microFade = 1.0 - smoothstep(22.0, 130.0, camDist);

            vec4 c1Pos = max(vCustom1, vec4(0.0));
            float c1Sum = dot(c1Pos, vec4(1.0));
            vec4 semW = (c1Sum > 0.01) ? (c1Pos / c1Sum) : vec4(0.0, 1.0, 0.0, 0.0);

            int lithId = int(clamp(floor(clamp(vCustom0.x * 7.0, 0.0, 7.0) + 0.5), 0.0, 7.0));
            float semWet = clamp(vCustom0.y, 0.0, 1.0);
            float semSlope = clamp(vCustom0.z, 0.0, 1.0);
            float semSoil = clamp(vCustom0.w, 0.0, 1.0);
            float bakedAo = (vVertCol4.a > 0.005) ? clamp(vVertCol4.a, 0.25, 1.0) : 1.0;

            float wGrass = semW.x;
            float wRock = semW.y;
            float wMoss = semW.z;
            float wSpec = semW.w;

            // Steep faces >= 45 deg expose crisp stratified limestone/basalt/granite rock, NEVER flat grass or heavy olive moss!
            float wallT = 1.0 - smoothstep(0.42, 0.72, wn.y);
            if (wallT > 0.001) {
              float shG = wGrass * wallT;
              float shM = wMoss * wallT * 0.88;
              wGrass -= shG;
              wMoss -= shM;
              wRock += shG + shM;
            }

            float northAsp = clamp(-wn.z, 0.0, 1.0);
            float effSnowline = 178.0 - northAsp * 24.0 + semSlope * 36.0;
            float snowSel = clamp(smoothstep(effSnowline - 18.0, effSnowline + 26.0, vSeedWorldPos.y), 0.0, 1.0);
            float sandSel = (1.0 - smoothstep(2.6, 7.2, vSeedWorldPos.y)) * smoothstep(0.10, 0.26, semSoil) * (1.0 - snowSel);
            float cobSel = clamp(1.0 - snowSel - sandSel, 0.0, 1.0);
            float wSnow = wSpec * snowSel;
            float wSand = wSpec * sandSel;
            float wCob = wSpec * cobSel;

            vec3 triW = pow(abs(wn), vec3(4.0));
            triW /= max(triW.x + triW.y + triW.z, 0.0001);
            float hSum = max(triW.x + triW.z, 0.0001);
            float wxP = triW.x / hSum, wzP = triW.z / hSum;

            vec3 lithL, lithD, lithV; float bedM, basW, dryR;
            decodeLith(lithId, lithL, lithD, lithV, bedM, basW, dryR);

            float macroA = tFbm(vSeedWorldPos.xz * 0.042);
            float macroB = tFbm(vSeedWorldPos.xz * 0.135 + vec2(31.4, -19.2));
            float macroMod = mix(0.89, 1.11, macroA * 0.65 + macroB * 0.35);

            float dip = dot(vSeedWorldPos.xz, vec2(0.024, 0.016));
            float fNoise = tFbm(vSeedWorldPos.xz * 0.0048 + vec2(9.1, -13.7)) - 0.5;
            float fShift = (smoothstep(-0.07, 0.07, fNoise) - 0.5) * 3.6;
            float geoY = vSeedWorldPos.y - dip - fShift + (tFbm(vSeedWorldPos.xz * 0.038) - 0.5) * 1.1;
            float bedCoord = geoY / bedM;
            float bedTone = tHash21(vec2(floor(bedCoord), float(lithId) * 17.3 + 4.1));
            float majorSeam = 1.0 - smoothstep(0.018, 0.095, min(fract(bedCoord), 1.0 - fract(bedCoord)));

            float stX, crX, fiX, idX, stZ, crZ, fiZ, idZ;
            vec2 uvX = vec2(vSeedWorldPos.z, geoY * (2.6 / bedM));
            vec2 uvZ = vec2(vSeedWorldPos.x, geoY * (2.6 / bedM));
            evalCliffWall(uvX, basW, stX, crX, fiX, idX);
            evalCliffWall(uvZ, basW, stZ, crZ, fiZ, idZ);

            float stBand = mix(stX * wxP + stZ * wzP, bedTone, 0.45);
            float crev = max(crX * wxP + crZ * wzP, majorSeam * 0.85);
            float fiss = fiX * wxP + fiZ * wzP;
            float bid = idX * wxP + idZ * wzP;

            float ledgeGrain = tMicroGrain(vSeedWorldPos.xz, 0.25);
            float triCrev = mix(crev, majorSeam * 0.72, triW.y) * detailFade;
            float triFiss = mix(fiss, 0.0, triW.y) * detailFade;

            vec3 rockCol = mix(lithD, lithL, clamp(stBand * 0.72 + macroA * 0.28, 0.0, 1.0));
            rockCol = mix(rockCol, lithV, smoothstep(0.38, 0.64, sin(bedCoord * 6.283 + bedTone * 4.0) * 0.5 + 0.5) * 0.42);
            rockCol *= mix(0.88, 1.10, mix(bid, ledgeGrain, triW.y));
            rockCol = mix(rockCol, rockCol * 0.48, clamp(triCrev * 0.68, 0.0, 0.72));
            rockCol = mix(rockCol, vec3(0.08, 0.10, 0.13), clamp(triFiss * 0.58, 0.0, 0.68));

            // Lush coastal meadow turf & deep alpine pine duff/moss (authored in sRGB, linearized below!)
            float bladeCell = tMicroGrain(vSeedWorldPos.xz * 1.45, 0.25);
            float lushP = smoothstep(0.24, 0.80, macroB);
            float dryUp = smoothstep(0.22, 0.55, semSlope) * (1.0 - semWet * 0.65);
            vec3 grassCol = mix(
              mix(vec3(0.18, 0.33, 0.14), vec3(0.26, 0.42, 0.17), lushP),
              mix(vec3(0.32, 0.48, 0.19), vec3(0.46, 0.44, 0.22), dryUp),
              clamp(bladeCell * 0.72 + lushP * 0.28, 0.0, 1.0)
            ) * macroMod;

            float mossB = clamp(smoothstep(0.25, 0.78, semWet), 0.0, 1.0);
            vec3 duffCol = mix(vec3(0.24, 0.19, 0.13), vec3(0.36, 0.28, 0.18), ledgeGrain * 0.6 + macroB * 0.4);
            vec3 velMoss = mix(vec3(0.15, 0.31, 0.12), vec3(0.25, 0.42, 0.16), bladeCell * 0.6 + macroA * 0.4);
            vec3 mossDuffCol = mix(duffCol, velMoss, mossB);
            if (semWet > 0.28 && wRock > 0.18) {
              rockCol = mix(rockCol, velMoss * 0.80, clamp(triCrev * smoothstep(0.28, 0.82, semWet) * 0.52, 0.0, 0.54));
            }

            vec3 snowCol = vec3(0.91, 0.94, 0.98);
            vec3 sandCol = mix(vec3(0.58, 0.51, 0.39), vec3(0.76, 0.68, 0.51), ledgeGrain) * macroMod;
            vec3 cobCol = mix(vec3(0.48, 0.44, 0.38), vec3(0.59, 0.54, 0.47), ledgeGrain) * macroMod;

            vec3 albSrgb = grassCol * wGrass + rockCol * wRock + mossDuffCol * wMoss + snowCol * wSnow + sandCol * wSand + cobCol * wCob;

            // Wet shore / stream darkening & gloss
            float shoreB = 1.0 - smoothstep(0.3, 2.4, vSeedWorldPos.y);
            float effWet = clamp(max(semWet, shoreB * (0.82 + 0.18 * tNoise(vSeedWorldPos.xz * 0.45))) * (1.0 - wSnow * 0.85), 0.0, 1.0);
            float terRough = clamp(0.92 * wGrass + dryR * wRock + 0.87 * wMoss + 0.62 * wSnow + 0.86 * wSand + 0.82 * wCob, 0.22, 0.96);
            if (effWet > 0.01) {
              albSrgb *= mix(1.0, 0.62, effWet * 0.80);
              terRough = mix(terRough, 0.22, effWet * 0.86);
            }

            // Convert sRGB terrain albedo -> true linear PBR space for ACES + SRGBColorSpace!
            vec3 albLin = srgbToLin(clamp(albSrgb, vec3(0.02), vec3(0.98)));
            float procAo = clamp(1.0 - triCrev * 0.36 - triFiss * 0.28, 0.44, 1.0);
            float terAo = clamp(procAo * mix(1.0, bakedAo, 0.72), 0.32, 1.0);
            diffuseColor.rgb = clamp(albLin * mix(1.0, terAo, 0.52), vec3(0.004), vec3(0.95));

            float terBump = ((stBand - 0.5) * (1.0 - triW.y) + (bladeCell - 0.5) * 0.35 * triW.y) * detailFade;
            vec3 terPerturbW = vec3(
              (tNoise(vSeedWorldPos.zy * 2.1) - 0.5) * 0.20,
              terBump * 0.16,
              (tNoise(vSeedWorldPos.xy * 2.1) - 0.5) * 0.20
            ) * detailFade;
            float vSeedSnowMask = wSnow;
          \`)
          .replace('#include <roughnessmap_fragment>', \`
            #include <roughnessmap_fragment>
            roughnessFactor = terRough;
          \`)
          .replace('#include <normal_fragment_maps>', \`
            #include <normal_fragment_maps>
            normal = normalize(normal + (viewMatrix * vec4(terPerturbW, 0.0)).xyz);
          \`)
          .replace('#include <aomap_fragment>', \`
            #include <aomap_fragment>
            reflectedLight.indirectDiffuse *= terAo;
          \`)
          .replace('#include <fog_fragment>', \`
            #include <fog_fragment>
            gl_FragColor.rgb = seedApplyUnifiedAerial(gl_FragColor.rgb, vSeedWorldPos, vSeedWorldNormal, vSeedSnowMask);
          \`);
      };
      return mat;
    }

    // 2B. v0.5 Adaptive Horizon Ring 1-3 Alpine Mountain Shader (horizon.gd::_ensure_v5_aerial_material 1:1 port)
    function createHorizonV5Material() {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
        metalness: 0.0,
        fog: false,
      });
      mat.customProgramCacheKey = () => 'seed-v05-horizon-aerial-v1';
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uAerial);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', \`#include <common>
            attribute vec4 aColor4;
            varying vec3 vSeedWorldPos;
            varying vec3 vSeedWorldNormal;
            varying vec4 vHorCol4;
          \`)
          .replace('#include <project_vertex>', \`
            #include <project_vertex>
            vSeedWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
            vSeedWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
            vHorCol4 = aColor4;
          \`);

        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', \`#include <common>
            \${AERIAL_GLSL_HELPERS}
            varying vec3 vSeedWorldPos;
            varying vec3 vSeedWorldNormal;
            varying vec4 vHorCol4;

            float hHash21(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973)); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
            float hVnoise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(hHash21(i),hHash21(i+vec2(1,0)),u.x), mix(hHash21(i+vec2(0,1)),hHash21(i+vec2(1,1)),u.x), u.y); }
          \`)
          .replace('#include <color_fragment>', \`
            #include <color_fragment>
            vec3 wn = normalize(vSeedWorldNormal);
            vec3 baseAlbSrgb = vHorCol4.rgb;
            if (dot(baseAlbSrgb, vec3(1.0)) < 0.005) baseAlbSrgb = vec3(0.30, 0.37, 0.28);

            // Natural multi-scale granite/slate rocky crag variation & macro forest mottling (1:1 port of V05-VISUAL-HOTFIX horizon.gd — ZERO horizontal zebra striping!)
            vec2 rotP = vec2(
              vSeedWorldPos.x * 0.81915 - vSeedWorldPos.z * 0.57358,
              vSeedWorldPos.x * 0.57358 + vSeedWorldPos.z * 0.81915
            );
            float cragCoarse = hVnoise(vSeedWorldPos.xz * 0.0075 + vec2(3.1, 7.4));
            float cragMid = hVnoise(rotP * 0.024 + vec2(vSeedWorldPos.y * 0.004, -vSeedWorldPos.y * 0.003));
            float cragFine = hVnoise(vSeedWorldPos.xz * 0.068 + rotP * 0.019);
            float cragMix = clamp(cragCoarse * 0.45 + cragMid * 0.35 + cragFine * 0.20, 0.0, 1.0);
            float macroV = hVnoise(vSeedWorldPos.xz * 0.016) * 0.60 + hVnoise(rotP * 0.048) * 0.40;
            float steepW = 1.0 - smoothstep(0.55, 0.88, wn.y);
            vec3 forestBelt = mix(vec3(0.16, 0.27, 0.17), vec3(0.24, 0.34, 0.20), macroV);
            vec3 graniteCrag = mix(vec3(0.36, 0.39, 0.44), vec3(0.56, 0.58, 0.62), cragMix);
            float rockT = clamp(smoothstep(105.0, 240.0, vSeedWorldPos.y) * 0.78 + steepW * 0.68, 0.0, 1.0);
            vec3 geoBlend = mix(forestBelt, graniteCrag, rockT);
            vec3 surfSrgb = mix(baseAlbSrgb, geoBlend, 0.52);
            surfSrgb = mix(surfSrgb, surfSrgb * mix(vec3(0.86, 0.88, 0.92), vec3(1.10, 1.11, 1.13), cragMix), steepW * 0.48);
            surfSrgb *= mix(0.92, 1.08, macroV);

            float northAsp = clamp(-wn.z, 0.0, 1.0);
            float ridgeMod = (cragCoarse - 0.5) * 34.0 + (cragMid - 0.5) * 18.0;
            float effSnowline = 260.0 - northAsp * 28.0 + steepW * 72.0 + ridgeMod;
            float altSnow = smoothstep(effSnowline - 24.0, effSnowline + 48.0, vSeedWorldPos.y) * smoothstep(0.40, 0.72, wn.y);
            float horSnowMask = clamp(max(vHorCol4.a, altSnow), 0.0, 1.0);
            surfSrgb = mix(surfSrgb, vec3(0.92, 0.94, 0.98), horSnowMask * 0.80);

            diffuseColor.rgb = srgbToLin(clamp(surfSrgb, vec3(0.02), vec3(0.985)));
            float horRough = mix(0.89, 0.68, horSnowMask);
          \`)
          .replace('#include <roughnessmap_fragment>', \`
            #include <roughnessmap_fragment>
            roughnessFactor = horRough;
          \`)
          .replace('#include <fog_fragment>', \`
            #include <fog_fragment>
            gl_FragColor.rgb = seedApplyUnifiedAerial(gl_FragColor.rgb, vSeedWorldPos, vSeedWorldNormal, horSnowMask);
          \`);
      };
      return mat;
    }

    // 2C. MountainCityPatch & Capital Cobble/Ashlar Masonry Relief Shader (with unified aerial perspective)
    function createCobbleReliefMaterial(opts = {}) {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(opts.color?.[0] ?? 1, opts.color?.[1] ?? 1, opts.color?.[2] ?? 1),
        vertexColors: Boolean(opts.vertexColors),
        roughness: 0.82,
        metalness: 0.0,
        side: opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
        fog: false,
      });
      const forcedMatId = Number.isFinite(opts.matId) ? opts.matId : 2;
      const forcedRole = Number.isFinite(opts.role) ? opts.role : 0.25;
      mat.customProgramCacheKey = () => 'seed-v05-cobble-aerial-v1';
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uAerial);
        shader.uniforms.uForcedMatId = { value: forcedMatId };
        shader.uniforms.uForcedRole = { value: forcedRole };
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', \`#include <common>
            varying vec3 vSeedWorldPos;
            varying vec3 vSeedWorldNormal;
            varying vec2 vSeedTagUv;
          \`)
          .replace('#include <project_vertex>', \`
            #include <project_vertex>
            vSeedWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
            vSeedWorldNormal = normalize(mat3(modelMatrix) * objectNormal);
            vSeedTagUv = uv;
          \`);
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', \`#include <common>
            \${AERIAL_GLSL_HELPERS}
            uniform float uForcedMatId;
            uniform float uForcedRole;
            varying vec3 vSeedWorldPos;
            varying vec3 vSeedWorldNormal;
            varying vec2 vSeedTagUv;

            float cHash21(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973)); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
            float cNoise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(cHash21(i),cHash21(i+vec2(1,0)),u.x), mix(cHash21(i+vec2(0,1)),cHash21(i+vec2(1,1)),u.x), u.y); }
            float cFbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<3;i++){ v+=a*cNoise(p); p=p*2.07+vec2(13.7,9.2); a*=0.5; } return v; }
            vec3 cCourse(vec2 uv, vec2 cellSz, float stag, float sw, float bw) {
              vec2 sc = uv / max(cellSz, vec2(0.05));
              float row = floor(sc.y);
              float rs = mod(row, 2.0) * stag + (cHash21(vec2(row, 7.13)) - 0.5) * 0.14;
              vec2 sh = vec2(sc.x + rs, sc.y);
              vec2 cid = floor(sh); vec2 f = fract(sh);
              float rnd = cHash21(cid + vec2(19.3, 41.7));
              vec2 ed = min(f, 1.0 - f); float me = min(ed.x, ed.y);
              float seam = 1.0 - smoothstep(sw * 0.45, sw, me);
              float bev = smoothstep(sw, sw + bw, me);
              return vec3(mix(0.06, mix(0.66, 1.0, floor(rnd*4.0+0.5)*0.25), bev), seam, rnd);
            }
          \`)
          .replace('#include <color_fragment>', \`
            #include <color_fragment>
            vec3 wn = normalize(vSeedWorldNormal);
            float dist = length(cameraPosition - vSeedWorldPos);
            float dFade = 1.0 - smoothstep(48.0, 260.0, dist);
            float macro = cFbm(vSeedWorldPos.xz * 0.075);
            float micro = cNoise(vSeedWorldPos.xz * 10.0);
            // Vertex colors from Godot are already linearized in buildGeometryFromSurface;
            // work in warm weathered Freeport stone sRGB palette then linearize cleanly!
            vec3 vTint = pow(max(diffuseColor.rgb, vec3(0.001)), vec3(1.0 / 2.2));
            if (dot(vTint, vec3(1.0)) < 0.05) vTint = vec3(0.56, 0.52, 0.45);
            vec3 albSrgb = vTint;
            float cobAo = 1.0;
            vec3 cobPerturb = vec3(0.0);

            if (wn.y >= 0.55) {
              // Warm weathered Freeport cobblestone streets & stair treads
              vec3 cm = cCourse(vSeedWorldPos.xz, vec2(0.92, 0.62), 0.5, 0.048, 0.085);
              vec3 warmS = mix(vec3(0.46, 0.41, 0.34), vec3(0.60, 0.53, 0.44), cm.z);
              albSrgb = mix(albSrgb * 0.84, warmS, 0.66) * (0.90 + 0.18 * cm.z) * mix(0.88, 1.10, macro);
              float moss = smoothstep(0.44, 0.80, cFbm(vSeedWorldPos.xz * 0.22)) * 0.58;
              vec3 seamCol = mix(vec3(0.24, 0.21, 0.17), vec3(0.18, 0.30, 0.14), moss);
              float es = cm.y * 0.54 * dFade;
              albSrgb = mix(albSrgb, seamCol, es);
              cobAo = mix(1.0, 0.58, es);
              cobPerturb = vec3((cm.z - 0.5) * 0.10, 0.0, (micro - 0.5) * 0.10) * dFade;
            } else {
              // Weathered warm sandstone & dove-grey hillside ashlar retaining walls / plinths
              vec2 wuv = (abs(wn.x) > abs(wn.z)) ? vec2(vSeedWorldPos.z, vSeedWorldPos.y) : vec2(vSeedWorldPos.x, vSeedWorldPos.y);
              vec3 wm = cCourse(wuv, vec2(1.18, 0.52), 0.5, 0.044, 0.075);
              vec3 stoneCol = mix(vec3(0.42, 0.39, 0.35), vec3(0.60, 0.54, 0.46), wm.z);
              float dampBase = 1.0 - smoothstep(0.0, 2.2, fract(vSeedWorldPos.y * 0.15) * 8.0);
              albSrgb = mix(albSrgb * 0.82, stoneCol, 0.68) * (0.88 + 0.20 * wm.z) * mix(0.86, 1.10, macro);
              albSrgb *= mix(1.0, 0.90, dampBase * 0.25);
              float wmoss = smoothstep(0.46, 0.84, cFbm(wuv * 0.24)) * 0.55;
              vec3 wSeam = mix(albSrgb * 0.54, vec3(0.18, 0.30, 0.14), wmoss);
              float es = wm.y * 0.58 * dFade;
              albSrgb = mix(albSrgb, wSeam, es);
              cobAo = mix(1.0, 0.58, es);
              cobPerturb = vec3((wm.z - 0.5) * 0.12, (wm.x - 0.5) * 0.12, (wm.z - 0.5) * 0.12) * dFade;
            }
            diffuseColor.rgb = srgbToLin(clamp(albSrgb, vec3(0.03), vec3(0.92))) * mix(1.0, cobAo, 0.48);
          \`)
          .replace('#include <normal_fragment_maps>', \`
            #include <normal_fragment_maps>
            normal = normalize(normal + (viewMatrix * vec4(cobPerturb, 0.0)).xyz);
          \`)
          .replace('#include <aomap_fragment>', \`
            #include <aomap_fragment>
            reflectedLight.indirectDiffuse *= cobAo;
          \`)
          .replace('#include <fog_fragment>', \`
            #include <fog_fragment>
            gl_FragColor.rgb = seedApplyUnifiedAerial(gl_FragColor.rgb, vSeedWorldPos, vSeedWorldNormal, 0.0);
          \`);
      };
      return mat;
    }

    // 2D. Water Surface Shader (Beer-Lambert Teal + Fresnel + Caustics + Unified Aerial)
    function createWaterMaterial() {
      return new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          ...uAerial,
        },
        vertexShader: \`
          uniform float uTime;
          varying vec3 vWPos;
          varying vec2 vUv;
          varying float vWave;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            float w = sin(wp.x * 0.35 + wp.z * 0.25 + uTime * 2.0) * 0.04 + cos(wp.x * 0.65 - wp.z * 0.45 - uTime * 1.5) * 0.025;
            wp.y += w;
            vWave = w;
            vWPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        \`,
        fragmentShader: \`
          uniform float uTime;
          \${AERIAL_GLSL_HELPERS}
          varying vec3 vWPos;
          varying vec2 vUv;
          varying float vWave;

          float wH(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
          float wN(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(wH(i),wH(i+vec2(1,0)),u.x), mix(wH(i+vec2(0,1)),wH(i+vec2(1,1)),u.x), u.y); }

          void main() {
            vec2 xz = vWPos.xz;
            vec2 ruv = xz * 0.55 + vec2(uTime * 0.25, -uTime * 0.20);
            float nx = (wN(ruv) - 0.5) * 0.14 + (wN(ruv * 2.7 + 3.1) - 0.5) * 0.07;
            float nz = (wN(ruv * 1.37 + 7.2) - 0.5) * 0.14 + (wN(ruv * 2.9 - 2.3) - 0.5) * 0.07;
            vec3 n = normalize(vec3(nx, 1.0, nz));
            vec3 v = normalize(cameraPosition - vWPos);
            float ndv = clamp(dot(n, v), 0.0, 1.0);
            float om = 1.0 - ndv;
            float fres = clamp(0.025 + 0.975 * om * om * om * om * om, 0.0, 0.86);

            vec3 sunN = normalize(uAerialSunDir);
            vec3 refl = reflect(-v, n);
            vec3 skyRefl = mix(vec3(0.24, 0.44, 0.62), uAerialSunInscatter, pow(max(dot(refl, sunN), 0.0), 3.0) * 0.65);
            float spec = pow(max(dot(refl, sunN), 0.0), 120.0) * 1.6 + pow(max(dot(refl, sunN), 0.0), 22.0) * 0.20;

            vec3 shallowCol = vec3(0.07, 0.34, 0.40);
            vec3 deepCol = vec3(0.02, 0.11, 0.20);
            float coastalBand = smoothstep(8.0, 180.0, length(xz - vec2(-220.0, -350.0)));
            vec3 waterBody = mix(shallowCol, deepCol, coastalBand);

            float foamN = wN(xz * 0.9 + vec2(uTime * 0.3, uTime * 0.4));
            float crestFoam = smoothstep(0.044, 0.062, vWave) * smoothstep(0.45, 0.82, foamN) * 0.42;

            vec3 col = mix(waterBody, skyRefl, fres * 0.72) + uAerialSunInscatter * spec * 0.75;
            col = mix(col, vec3(0.84, 0.91, 0.96), crestFoam);
            col = seedApplyUnifiedAerial(col, vWPos, n, 0.0);

            gl_FragColor = vec4(col, clamp(0.82 + fres * 0.16, 0.78, 0.97));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        \`,
      });
    }

    // 2E. Volumetric Hydro-Mill Waterfall Shader
    function createWaterfallMaterial() {
      return new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { ...uAerial },
        vertexShader: \`
          uniform float uTime;
          varying vec3 vWPos; varying vec2 vUv; varying float vCollar;
          void main() {
            vUv = uv;
            float dropT = clamp(uv.y, 0.0, 1.0);
            vCollar = smoothstep(0.68, 1.0, dropT);
            vec3 p = position + normalize(normal) * (0.20 + vCollar * vCollar * 0.42);
            vec4 wp = modelMatrix * vec4(p, 1.0);
            vWPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        \`,
        fragmentShader: \`
          uniform float uTime;
          \${AERIAL_GLSL_HELPERS}
          varying vec3 vWPos; varying vec2 vUv; varying float vCollar;
          float wfH(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
          float wfN(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*(3.0-2.0*f); return mix(mix(wfH(i),wfH(i+vec2(1,0)),u.x), mix(wfH(i+vec2(0,1)),wfH(i+vec2(1,1)),u.x), u.y); }
          void main() {
            float dT = clamp(vUv.y, 0.0, 1.0);
            float st = wfN(vec2(vUv.x * 8.5, dT * 5.0 - uTime * 3.0)) * 0.65 + wfN(vec2(vUv.x * 4.0, dT * 2.5 - uTime * 2.0)) * 0.35;
            float aer = clamp((1.0 - smoothstep(0.0, 0.22, dT)) * 0.78 + smoothstep(0.32, 0.72, st) * 0.68 + vCollar * 0.85, 0.0, 1.0);
            vec3 col = mix(vec3(0.08, 0.34, 0.48), vec3(0.90, 0.95, 0.99), aer);
            col = seedApplyUnifiedAerial(col, vWPos, vec3(0.0, 0.2, 1.0), 0.0);
            float ep = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
            gl_FragColor = vec4(col, clamp(0.82 * ep, 0.0, 0.96));
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        \`,
      });
    }

    // 2F. Patch StandardMaterial3D & GLB Voxel-Atlas Materials with Baked AO + Unified Aerial Perspective
    function patchStandardWithAerial(mat) {
      if (!mat || mat.userData.__v05AerialPatched) return mat;
      mat.fog = false;
      mat.userData.__v05AerialPatched = true;
      const prevCompile = mat.onBeforeCompile;
      mat.onBeforeCompile = (shader, ren) => {
        if (typeof prevCompile === 'function') prevCompile(shader, ren);
        Object.assign(shader.uniforms, uAerial);
        if (!shader.vertexShader.includes('vSeedWorldPos')) {
          shader.vertexShader = shader.vertexShader
            .replace('#include <common>', \`#include <common>
              varying vec3 vSeedWorldPos;
              varying vec3 vSeedWorldNormal;
            \`)
            .replace('#include <project_vertex>', \`
              #include <project_vertex>
              vec4 swp = vec4(transformed, 1.0);
              vec3 swn = objectNormal;
              #ifdef USE_INSTANCING
                swp = instanceMatrix * swp;
                swn = mat3(instanceMatrix) * swn;
              #endif
              vSeedWorldPos = (modelMatrix * swp).xyz;
              vSeedWorldNormal = normalize(mat3(modelMatrix) * swn);
            \`);
        }
        if (!shader.fragmentShader.includes('seedApplyUnifiedAerial')) {
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', \`#include <common>
              \${AERIAL_GLSL_HELPERS}
              varying vec3 vSeedWorldPos;
              varying vec3 vSeedWorldNormal;
            \`)
            .replace('#include <fog_fragment>', \`
              #include <fog_fragment>
              gl_FragColor.rgb = seedApplyUnifiedAerial(gl_FragColor.rgb, vSeedWorldPos, vSeedWorldNormal, 0.0);
            \`);
        }
      };
      return mat;
    }

    const gltfLoader = new GLTFLoader();
    const glbAssetCache = new Map();

    function patchVoxelAtlasMaterial(mat, gltfMatDef, extraTexMap, enableAerial = true) {
      if (!mat) return mat;
      mat.fog = false;
      const extras = gltfMatDef?.extras || mat.userData || {};
      const matName = String(mat.name || gltfMatDef?.name || '').toLowerCase();
      const renderBucket = String(extras.renderBucket || '').toLowerCase();
      const isTranslucent = renderBucket === 'translucent' || gltfMatDef?.alphaMode === 'BLEND' || matName.includes('translucent') || matName.includes('glass');
      const isAlphaMask = gltfMatDef?.alphaMode === 'MASK';
      const isEmissive = renderBucket === 'emissive' || matName.includes('emissive');
      const hasAlbedoAo = Boolean(mat.map && (extras.pageTextures?.albedo_ao != null || matName.includes('atlas')));

      if (mat.map) {
        mat.map.magFilter = THREE.NearestFilter;
        mat.map.minFilter = THREE.LinearMipmapLinearFilter;
        mat.map.anisotropy = 4;
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.needsUpdate = true;
      }

      if (isTranslucent) {
        mat.transparent = true;
        mat.depthWrite = false;
        mat.opacity = Math.min(mat.opacity ?? 1.0, 0.72);
      } else if (isAlphaMask) {
        mat.transparent = false;
        mat.alphaTest = gltfMatDef?.alphaCutoff ?? 0.5;
        mat.side = THREE.DoubleSide;
      } else {
        mat.transparent = false;
        mat.opacity = 1.0;
      }

      if (isEmissive) {
        mat.emissive = new THREE.Color(1.0, 0.84, 0.56);
        mat.emissiveIntensity = 1.85;
        if (!mat.emissiveMap && mat.map) mat.emissiveMap = mat.map;
      }

      if (hasAlbedoAo && !isTranslucent) {
        const matAtlasTex = extraTexMap?.matAtlasTex || null;
        const isRg8Ba = Boolean(extraTexMap?.isRg8Ba);
        const covEmiTex = extraTexMap?.covEmiTex || null;
        mat.customProgramCacheKey = () => enableAerial ? 'seed-v05-voxel-atlas-aerial-v1' : 'seed-v05-voxel-atlas-vm-v1';
        mat.onBeforeCompile = (shader) => {
          if (enableAerial) Object.assign(shader.uniforms, uAerial);
          shader.uniforms.uUseMatAtlas = { value: matAtlasTex ? 1.0 : 0.0 };
          shader.uniforms.uIsRg8Ba = { value: isRg8Ba ? 1.0 : 0.0 };
          shader.uniforms.uMatAtlasTex = { value: matAtlasTex };
          shader.uniforms.uUseCovEmi = { value: covEmiTex ? 1.0 : 0.0 };
          shader.uniforms.uCovEmiTex = { value: covEmiTex };
          if (enableAerial) {
            shader.vertexShader = shader.vertexShader
              .replace('#include <common>', \`#include <common>
                varying vec3 vSeedWorldPos;
                varying vec3 vSeedWorldNormal;
              \`)
              .replace('#include <project_vertex>', \`
                #include <project_vertex>
                vec4 swp = vec4(transformed, 1.0);
                vec3 swn = objectNormal;
                #ifdef USE_INSTANCING
                  swp = instanceMatrix * swp;
                  swn = mat3(instanceMatrix) * swn;
                #endif
                vSeedWorldPos = (modelMatrix * swp).xyz;
                vSeedWorldNormal = normalize(mat3(modelMatrix) * swn);
              \`);
          }
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', \`#include <common>
              \${enableAerial ? AERIAL_GLSL_HELPERS + 'varying vec3 vSeedWorldPos; varying vec3 vSeedWorldNormal;' : ''}
              uniform float uUseMatAtlas;
              uniform float uIsRg8Ba;
              uniform sampler2D uMatAtlasTex;
              uniform float uUseCovEmi;
              uniform sampler2D uCovEmiTex;
            \`)
            .replace('#include <map_fragment>', \`
              float voxBakedAo = 1.0;
              #ifdef USE_MAP
                vec4 sampledDiffuseColor = texture2D( map, vMapUv );
                voxBakedAo = mix( 1.0, clamp( sampledDiffuseColor.a, 0.0, 1.0 ), 0.76 );
                diffuseColor.rgb *= sampledDiffuseColor.rgb * mix( 1.0, voxBakedAo, 0.62 );
              #endif
            \`)
            .replace('#include <roughnessmap_fragment>', \`
              #include <roughnessmap_fragment>
              #ifdef USE_MAP
                if ( uUseMatAtlas > 0.5 ) {
                  vec4 mSamp = texture2D( uMatAtlasTex, vMapUv );
                  float aRough = ( uIsRg8Ba > 0.5 ) ? mSamp.b : mSamp.g;
                  roughnessFactor = clamp( aRough, 0.08, 0.96 );
                }
              #endif
            \`)
            .replace('#include <metalnessmap_fragment>', \`
              #include <metalnessmap_fragment>
              #ifdef USE_MAP
                if ( uUseMatAtlas > 0.5 ) {
                  vec4 mSampM = texture2D( uMatAtlasTex, vMapUv );
                  float aMetal = ( uIsRg8Ba > 0.5 ) ? mSampM.a : mSampM.b;
                  metalnessFactor = clamp( aMetal, 0.0, 0.94 );
                }
              #endif
            \`)
            .replace('#include <aomap_fragment>', \`
              #include <aomap_fragment>
              reflectedLight.indirectDiffuse *= voxBakedAo;
            \`)
            .replace('#include <emissivemap_fragment>', \`
              #include <emissivemap_fragment>
              #ifdef USE_MAP
                if ( uUseCovEmi > 0.5 ) {
                  float eMask = texture2D( uCovEmiTex, vMapUv ).g;
                  totalEmissiveRadiance += diffuseColor.rgb * eMask * 2.0;
                }
              #endif
            \`)
            .replace('#include <fog_fragment>', \`
              #include <fog_fragment>
              \${enableAerial ? 'gl_FragColor.rgb = seedApplyUnifiedAerial(gl_FragColor.rgb, vSeedWorldPos, vSeedWorldNormal, 0.0);' : ''}
            \`);
        };
      } else if (enableAerial) {
        patchStandardWithAerial(mat);
      }

      mat.needsUpdate = true;
      return mat;
    }

    function pruneToSingleLod(root, preferredLod = 0) {
      const wanted = \`LOD\${preferredLod}\`;
      const walk = (node) => {
        if (!node || !Array.isArray(node.children) || node.children.length === 0) return;
        const lodKids = node.children.filter((c) => /^LOD[012]$/i.test(c.name || ''));
        if (lodKids.length >= 2) {
          const chosen = lodKids.find((c) => (c.name || '').toUpperCase() === wanted)
            || lodKids.find((c) => (c.name || '').toUpperCase() === 'LOD1')
            || lodKids.find((c) => (c.name || '').toUpperCase() === 'LOD0')
            || lodKids[0];
          for (const lk of lodKids) if (lk !== chosen) node.remove(lk);
        }
        for (const c of [...node.children]) walk(c);
      };
      walk(root);
    }

    async function loadCatalogGlb(url, preferredLod = 0, enableAerial = true) {
      const cacheKey = \`\${url}#LOD\${preferredLod}#A\${enableAerial ? 1 : 0}\`;
      if (glbAssetCache.has(cacheKey)) {
        return glbAssetCache.get(cacheKey).clone(true);
      }
      const gltf = await gltfLoader.loadAsync(url);
      const root = gltf.scene;
      pruneToSingleLod(root, preferredLod);

      const gltfJson = gltf.parser?.json || {};
      const matDefsByName = new Map();
      for (const md of (gltfJson.materials || [])) if (md?.name) matDefsByName.set(md.name, md);

      const extraTexByMatName = new Map();
      for (const md of (gltfJson.materials || [])) {
        const ex = md?.extras;
        if (!ex) continue;
        const entry = { matAtlasTex: null, isRg8Ba: false, covEmiTex: null };
        const rg8Idx = ex.pageTextures?.mat_rg8_ba ?? ex.matRg8BaTextureIndex;
        const legacyIdx = ex.matIdTextureIndex;
        const covIdx = ex.pageTextures?.coverage_emissive ?? ex.coverageEmissiveTextureIndex;
        try {
          if (rg8Idx != null) { entry.matAtlasTex = await gltf.parser.getDependency('texture', rg8Idx); entry.isRg8Ba = true; }
          else if (legacyIdx != null) { entry.matAtlasTex = await gltf.parser.getDependency('texture', legacyIdx); }
          if (entry.matAtlasTex) {
            entry.matAtlasTex.magFilter = THREE.NearestFilter;
            entry.matAtlasTex.minFilter = THREE.NearestFilter;
            entry.matAtlasTex.colorSpace = THREE.NoColorSpace;
          }
          if (covIdx != null) {
            entry.covEmiTex = await gltf.parser.getDependency('texture', covIdx);
            if (entry.covEmiTex) {
              entry.covEmiTex.magFilter = THREE.NearestFilter;
              entry.covEmiTex.minFilter = THREE.NearestFilter;
              entry.covEmiTex.colorSpace = THREE.NoColorSpace;
            }
          }
        } catch (_err) {}
        if (md?.name) extraTexByMatName.set(md.name, entry);
      }

      root.traverse((obj) => {
        if (!obj.isMesh) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        let anyTrans = false;
        for (const m of mats) {
          patchVoxelAtlasMaterial(m, matDefsByName.get(m?.name) || null, extraTexByMatName.get(m?.name) || null, enableAerial);
          if (m?.transparent) anyTrans = true;
        }
        obj.castShadow = !anyTrans;
        obj.receiveShadow = true;
      });
      glbAssetCache.set(cacheKey, root);
      return root.clone(true);
    }

    // ========================================================================
    // 3. Binary Dump Geometry & Instanced Pine Forest Assembly
    // ========================================================================
    function threeMat4FromGodot12(arr, off = 0) {
      const m = new THREE.Matrix4();
      m.set(
        arr[off],     arr[off + 3], arr[off + 6], arr[off + 9],
        arr[off + 1], arr[off + 4], arr[off + 7], arr[off + 10],
        arr[off + 2], arr[off + 5], arr[off + 8], arr[off + 11],
        0,            0,            0,            1
      );
      return m;
    }

    function flipWindingIndices(idx) {
      const out = new Uint32Array(idx.length);
      for (let i = 0; i + 2 < idx.length; i += 3) {
        out[i] = idx[i]; out[i + 1] = idx[i + 2]; out[i + 2] = idx[i + 1];
      }
      return out;
    }

    function buildGeometryFromSurface(surf, binBuf) {
      if (!surf?.pos || surf.pos.off < 0 || surf.pos.count <= 0) return null;
      const pos = new Float32Array(binBuf, surf.pos.off, surf.pos.count);
      const vCount = (pos.length / 3) | 0;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

      if (surf.nrm && surf.nrm.off >= 0 && surf.nrm.count > 0) {
        geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(binBuf, surf.nrm.off, surf.nrm.count), 3));
      }
      if (surf.uv && surf.uv.off >= 0 && surf.uv.count > 0) {
        geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(binBuf, surf.uv.off, surf.uv.count), 2));
      } else {
        const uv = new Float32Array(vCount * 2);
        for (let i = 0; i < vCount; i += 1) { uv[i * 2] = pos[i * 3] * 0.25; uv[i * 2 + 1] = pos[i * 3 + 2] * 0.25; }
        geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      }
      if (surf.col && surf.col.off >= 0 && surf.col.count > 0) {
        const rawCol = new Float32Array(binBuf, surf.col.off, surf.col.count);
        const linCol = new Float32Array(rawCol.length);
        for (let i = 0; i < rawCol.length; i += 1) {
          const v = rawCol[i];
          linCol[i] = v > 0 ? Math.pow(Math.min(v, 1.0), 2.2) : 0.0;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(linCol, 3));
      }
      if (surf.col4 && surf.col4.off >= 0 && surf.col4.count === vCount * 4) {
        geo.setAttribute('aColor4', new THREE.BufferAttribute(new Float32Array(binBuf, surf.col4.off, surf.col4.count), 4));
      } else {
        const c4 = new Float32Array(vCount * 4);
        const c3 = (surf.col && surf.col.off >= 0 && surf.col.count === vCount * 3) ? new Float32Array(binBuf, surf.col.off, surf.col.count) : null;
        for (let i = 0; i < vCount; i += 1) {
          c4[i * 4 + 0] = c3 ? c3[i * 3 + 0] : 0.5;
          c4[i * 4 + 1] = c3 ? c3[i * 3 + 1] : 0.5;
          c4[i * 4 + 2] = c3 ? c3[i * 3 + 2] : 0.45;
          c4[i * 4 + 3] = 1.0;
        }
        geo.setAttribute('aColor4', new THREE.BufferAttribute(c4, 4));
      }
      if (surf.custom0 && surf.custom0.off >= 0 && surf.custom0.count === vCount * 4) {
        geo.setAttribute('aCustom0', new THREE.BufferAttribute(new Float32Array(binBuf, surf.custom0.off, surf.custom0.count), 4));
      }
      if (surf.custom1 && surf.custom1.off >= 0 && surf.custom1.count === vCount * 4) {
        geo.setAttribute('aCustom1', new THREE.BufferAttribute(new Float32Array(binBuf, surf.custom1.off, surf.custom1.count), 4));
      }
      if (surf.idx && surf.idx.off >= 0 && surf.idx.count > 0) {
        geo.setIndex(new THREE.BufferAttribute(flipWindingIndices(new Uint32Array(binBuf, surf.idx.off, surf.idx.count)), 1));
      } else {
        const seq = new Uint32Array(vCount);
        for (let i = 0; i + 2 < vCount; i += 3) { seq[i] = i; seq[i + 1] = i + 2; seq[i + 2] = i + 1; }
        geo.setIndex(new THREE.BufferAttribute(seq, 1));
      }
      if (!geo.attributes.normal) geo.computeVertexNormals();
      return geo;
    }

    const sharedTerrainV5Mat = createTerrainV5Material();
    const sharedHorizonV5Mat = createHorizonV5Material();
    const sharedWaterMat = createWaterMaterial();
    const sharedWaterfallMat = createWaterfallMaterial();
    const sharedCobbleStreetMat = createCobbleReliefMaterial({ matId: 2, role: 0.25 });
    const sharedCobbleWallMat = createCobbleReliefMaterial({ matId: 3, role: 0.0 });

    function pickSurfaceMaterial(am, surf, hasVcol) {
      const m = surf.mat || {};
      const kind = m.shaderKind || '';
      if (kind === 'terrain_v5' || am.category === 'terrain') {
        return { mat: sharedTerrainV5Mat, castShadow: true, receiveShadow: true };
      }
      if (kind === 'horizon_v5' || am.category === 'horizon') {
        return { mat: sharedHorizonV5Mat, castShadow: false, receiveShadow: true };
      }
      if (kind === 'waterfall' || am.tag === 'waterfall') {
        return { mat: sharedWaterfallMat, castShadow: false, receiveShadow: false };
      }
      if (kind === 'water' || am.tag === 'water' || am.category === 'water') {
        return { mat: sharedWaterMat, castShadow: false, receiveShadow: false };
      }
      if (kind === 'cobble') {
        const isSt = (m.matId === 2) || (am.name || '').toLowerCase().includes('street') || (am.name || '').toLowerCase().includes('stair');
        return { mat: isSt ? sharedCobbleStreetMat : sharedCobbleWallMat, castShadow: true, receiveShadow: true };
      }
      if (kind === 'foliage_card' || am.tag === 'foliage_card') {
        const fm = patchStandardWithAerial(new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.90,
          metalness: 0.0,
          side: THREE.DoubleSide,
        }));
        return { mat: fm, castShadow: false, receiveShadow: true };
      }
      const bc = m.color || [0.64, 0.62, 0.58, 1.0];
      const em = m.emission || [0, 0, 0];
      const hasEm = (em[0] + em[1] + em[2]) > 0.08;
      const isTrans = Boolean(m.translucent);
      const std = patchStandardWithAerial(new THREE.MeshStandardMaterial({
        color: new THREE.Color(bc[0], bc[1], bc[2]),
        vertexColors: Boolean(m.use_vcol && hasVcol),
        roughness: m.roughness ?? (hasEm ? 0.35 : 0.80),
        metalness: m.metalness ?? 0.04,
        emissive: hasEm ? new THREE.Color(em[0], em[1], em[2]) : new THREE.Color(0, 0, 0),
        emissiveIntensity: hasEm ? 1.5 : 0.0,
        transparent: isTrans,
        opacity: isTrans ? (m.alpha ?? 0.68) : 1.0,
        side: m.double_sided ? THREE.DoubleSide : THREE.FrontSide,
      }));
      return { mat: std, castShadow: !isTrans && !hasEm, receiveShadow: !isTrans };
    }

    let worldState = null;

    async function buildLiveV05World(worldCfg) {
      const scene = new THREE.Scene();
      scene.environment = envMap;
      scene.fog = null; // ZERO FogExp2! Unified single-pass height-exponential aerial perspective ONLY!

      const skyDome = createAlpineSkyDome();
      scene.add(skyDome);

      const sunLight = new THREE.DirectionalLight(0xffe1b4, 2.85);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 2.0;
      sunLight.shadow.camera.far = 420.0;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.045;
      sunLight.shadow.radius = 2.0;
      scene.add(sunLight);
      scene.add(sunLight.target);

      const hemiLight = new THREE.HemisphereLight(0x80b5e8, 0x3a3228, 0.68);
      scene.add(hemiLight);

      const fillLight = new THREE.DirectionalLight(0x6d9cd2, 0.36);
      scene.add(fillLight);

      const resp = await fetch('/dump.bin');
      if (!resp.ok) throw new Error('Failed to fetch /dump.bin: ' + resp.status);
      const binBuf = await resp.arrayBuffer();

      const stats = {
        arrayMeshCount: 0,
        glbInstanceCount: 0,
        instancedGlbBatches: 0,
        instancedGlbInstances: 0,
        foliageCardBatches: 0,
      };

      // A. Live Godot ArrayMeshes (v0.5 ProceduralTerrainChunks, Horizon Rings 1-3, MountainCityPatch, Water, Waterfall, Rotor)
      for (const am of (worldCfg.arrayMeshes || [])) {
        const xform = threeMat4FromGodot12(am.xform);
        for (const surf of (am.surfaces || [])) {
          const geo = buildGeometryFromSurface(surf, binBuf);
          if (!geo) continue;
          const hasVcol = Boolean(geo.attributes.color);
          const { mat, castShadow, receiveShadow } = pickSurfaceMaterial(am, surf, hasVcol);
          const mesh = new THREE.Mesh(geo, mat);
          mesh.applyMatrix4(xform);
          mesh.castShadow = castShadow;
          mesh.receiveShadow = receiveShadow;
          scene.add(mesh);
          stats.arrayMeshCount += 1;
        }
      }

      // B. Lightweight non-GLB MultiMesh cards (grass / wildflowers)
      for (const mm of (worldCfg.multiMeshes || [])) {
        if (!mm.xforms || mm.xforms.off < 0 || mm.count <= 0) continue;
        const xfArr = new Float32Array(binBuf, mm.xforms.off, mm.xforms.count);
        const colArr = (mm.cols && mm.cols.off >= 0 && mm.cols.count > 0) ? new Float32Array(binBuf, mm.cols.off, mm.cols.count) : null;
        for (const surf of (mm.surfaces || [])) {
          const geo = buildGeometryFromSurface(surf, binBuf);
          if (!geo) continue;
          const { mat } = pickSurfaceMaterial(mm, surf, false);
          const im = new THREE.InstancedMesh(geo, mat, mm.count);
          const tmpC = new THREE.Color();
          for (let i = 0; i < mm.count; i += 1) {
            im.setMatrixAt(i, threeMat4FromGodot12(xfArr, i * 12));
            if (colArr) {
              tmpC.setRGB(colArr[i * 3], colArr[i * 3 + 1], colArr[i * 3 + 2]);
              im.setColorAt(i, tmpC);
            }
          }
          im.instanceMatrix.needsUpdate = true;
          if (im.instanceColor) im.instanceColor.needsUpdate = true;
          im.castShadow = false;
          im.receiveShadow = true;
          scene.add(im);
          stats.foliageCardBatches += 1;
        }
      }

      // C. Real catalog .glb InstancedMesh Batches (SeedHabitatRenderer dense pine forests, shrubs, boulders, street props!)
      for (const batch of (worldCfg.instancedGlbBatches || [])) {
        if (!batch.url || !batch.xforms || batch.xforms.off < 0 || batch.count <= 0) continue;
        try {
          const protoRoot = await loadCatalogGlb(batch.url, batch.lod ?? 2, true);
          protoRoot.updateMatrixWorld(true);
          const xfArr = new Float32Array(binBuf, batch.xforms.off, batch.xforms.count);
          const subMeshes = [];
          protoRoot.traverse((obj) => {
            if (obj.isMesh && obj.geometry) {
              subMeshes.push({ geo: obj.geometry, mat: obj.material, localMat: obj.matrixWorld.clone() });
            }
          });
          const castSh = (batch.layer === 0 || batch.layer === 1 || batch.layer === 4 || batch.category === 'street_prop');
          for (const sm of subMeshes) {
            const im = new THREE.InstancedMesh(sm.geo, sm.mat, batch.count);
            const tmpM = new THREE.Matrix4();
            for (let i = 0; i < batch.count; i += 1) {
              tmpM.copy(threeMat4FromGodot12(xfArr, i * 12)).multiply(sm.localMat);
              im.setMatrixAt(i, tmpM);
            }
            im.instanceMatrix.needsUpdate = true;
            im.castShadow = castSh;
            im.receiveShadow = true;
            scene.add(im);
          }
          stats.instancedGlbBatches += 1;
          stats.instancedGlbInstances += batch.count;
        } catch (err) {
          console.warn('[V05-WebGL2] Instanced GLB skipped:', batch.asset_id, err?.message || err);
        }
      }

      // D. Real Hydrated .glb Assets (ALL 33 Hillside Pilot Buildings, ALL L01..L20 Landmarks incl. L18 & L20, Vessels, NPCs, Props)
      for (const asset of (worldCfg.glbInstances || [])) {
        if (!asset.url) continue;
        try {
          const obj = await loadCatalogGlb(asset.url, asset.lod ?? 0, true);
          const m4 = new THREE.Matrix4().fromArray(asset.mat4);
          obj.applyMatrix4(m4);
          scene.add(obj);
          stats.glbInstanceCount += 1;
        } catch (err) {
          console.warn('[V05-WebGL2] Hydrated GLB skipped:', asset.asset_id, err?.message || err);
        }
      }

      return { scene, skyDome, sunLight, hemiLight, fillLight, stats };
    }

    // ========================================================================
    // 4. Restored 1:1 Historical Freeport at Sundown UI Overlay Renderer
    // ========================================================================
    const PAGE_URL_MAP = {
      items_00: '/ui/atlas/items-00.png',
      items_01: '/ui/atlas/items-01.png',
      items_02: '/ui/atlas/items-02.png',
      garments_00: '/ui/atlas/garments-00.png',
    };
    const ICON_ALIAS = {
      sword: 'wpn_longsword',
      pickaxe: 'tool_iron_pickaxe',
      bucket: 'tool_watering_can',
      hotpot: 'food_scorpion_mushroom_hotpot',
      water_staff: 'item_potion_sapphire_blue',
      fire_staff: 'hud_spell_fireball',
      ration: 'food_artisan_crusty_bread_loaf',
      lantern: 'tool_storm_oil_lantern',
      bandage: 'item_linen_bandage_roll',
      warhammer: 'wpn_warhammer',
      guild_f: 'item_guild_plaque_f',
      seasons: 'hud_seasons_sun_wheel',
      dice: 'item_d20_icosahedron_die',
      hourglass: 'tool_hourglass_timer',
      mount: 'pet_armored_warhorse',
      pouch: 'item_dimensional_bag',
    };
    let atlasManifest = { assets: {}, aliases: {} };

    function esc(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function crownSvg(cls = 'fp-title-crown') {
      return '<svg class="' + cls + '" viewBox="0 0 96 76" fill="none" aria-hidden="true">'
        + '<line x1="6" y1="42" x2="22" y2="42" stroke="currentColor" stroke-width="1.4" opacity="0.65"/>'
        + '<line x1="74" y1="42" x2="90" y2="42" stroke="currentColor" stroke-width="1.4" opacity="0.65"/>'
        + '<circle cx="48" cy="36" r="26" stroke="currentColor" stroke-width="1.2" opacity="0.52"/>'
        + '<polygon points="48,10 64,46 32,46" stroke="currentColor" stroke-width="1.4" opacity="0.35" fill="none"/>'
        + '<path d="M26 48L22 25L37 36L48 15L59 36L74 25L70 48H26Z" fill="currentColor"/>'
        + '<polygon points="48,26 54,42 42,42" fill="#091c25"/>'
        + '<line x1="25" y1="53" x2="71" y2="53" stroke="currentColor" stroke-width="1.8" opacity="0.82"/>'
        + '<polygon points="48,57 52,63 48,71 44,63" fill="#ff855e"/>'
        + '</svg>';
    }

    function atlasSpriteHtml(rawId, sizePx = 30) {
      const key = String(rawId || 'sword').trim();
      const mapped = atlasManifest.assets[key] ? key : (ICON_ALIAS[key] || ICON_ALIAS[key.toLowerCase()] || atlasManifest.aliases?.[key.toLowerCase()] || 'wpn_longsword');
      const entry = atlasManifest.assets[mapped] || atlasManifest.assets['wpn_longsword'];
      if (!entry || !Array.isArray(entry.rect)) return '';
      const url = PAGE_URL_MAP[entry.page] || PAGE_URL_MAP.items_00;
      const [rx, ry, rw] = entry.rect;
      const sc = sizePx / Math.max(1, rw);
      return '<span class="fp-atlas-sprite" data-atlas-id="' + esc(mapped) + '" style="width:' + sizePx + 'px;height:' + sizePx + 'px;background-image:url(\\'' + url + '\\');background-size:' + (2048 * sc).toFixed(2) + 'px ' + (2048 * sc).toFixed(2) + 'px;background-position:-' + (rx * sc).toFixed(2) + 'px -' + (ry * sc).toFixed(2) + 'px;"></span>';
    }

    function menuBladeIconSvg(kind) {
      const c = 'viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
      if (kind === 'continue') return '<svg ' + c + '><circle cx="9" cy="9" r="6.8"/><polygon points="9,4.2 11.4,9 9,13.8 6.6,9" fill="currentColor" opacity="0.35"/></svg>';
      if (kind === 'new') return '<svg ' + c + '><path d="M14 4L6.2 11.8L4 14L6.2 11.8M11 4.5L13.5 7"/><path d="M4 14L7.2 13.2"/></svg>';
      if (kind === 'load') return '<svg ' + c + '><rect x="3.5" y="3" width="11" height="12" rx="1.2"/><line x1="6.5" y1="6.5" x2="11.5" y2="6.5"/><line x1="6.5" y1="9.5" x2="11.5" y2="9.5"/></svg>';
      if (kind === 'coop') return '<svg ' + c + '><path d="M3.5 13.5H14.5L13.2 7.5L10.5 10L9 5.5L7.5 10L4.8 7.5L3.5 13.5Z"/></svg>';
      return '<svg ' + c + '><circle cx="9" cy="9" r="2.6"/><path d="M9 2.5V4.3M9 13.7V15.5M2.5 9H4.3M13.7 9H15.5M4.4 4.4L5.7 5.7M12.3 12.3L13.6 13.6M13.6 4.4L12.3 5.7M5.7 12.3L4.4 13.6"/></svg>';
    }

    function toolbarSvg(kind) {
      const c = 'viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"';
      if (kind === 'bag') return '<svg ' + c + '><rect x="4" y="6.5" width="12" height="9.5" rx="1.5"/><path d="M7.5 6.5V5a2.5 2.5 0 0 1 5 0v1.5"/><line x1="4" y1="10.5" x2="16" y2="10.5"/><rect x="8.8" y="9.5" width="2.4" height="2.4" fill="currentColor"/></svg>';
      if (kind === 'wardrobe') return '<svg ' + c + '><path d="M6.5 4.2L4 6.6L6 8.6V15.8H14V8.6L16 6.6L13.5 4.2L11.5 5.4H8.5L6.5 4.2Z"/><line x1="10" y1="5.4" x2="10" y2="15.8"/></svg>';
      if (kind === 'trophy') return '<svg ' + c + '><path d="M6 4.5H14V8.5A4 4 0 0 1 6 8.5V4.5Z"/><path d="M6 6H4A1.5 1.5 0 0 0 5.5 9M14 6H16A1.5 1.5 0 0 1 14.5 9"/><line x1="10" y1="12.5" x2="10" y2="15.5"/><line x1="7" y1="15.5" x2="13" y2="15.5"/></svg>';
      if (kind === 'journal') return '<svg ' + c + '><rect x="4.5" y="3.5" width="11" height="13" rx="1.2"/><line x1="7.5" y1="7" x2="12.5" y2="7"/><line x1="7.5" y1="10" x2="12.5" y2="10"/><line x1="7.5" y1="13" x2="10.8" y2="13"/></svg>';
      return '<svg ' + c + '><circle cx="7.5" cy="10" r="2.7"/><line x1="10.2" y1="10" x2="16" y2="10"/><line x1="13.5" y1="10" x2="13.5" y2="12.5"/><line x1="15.5" y1="10" x2="15.5" y2="12"/></svg>';
    }

    function spineIconSvg(kind) {
      const c = 'viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
      if (kind === 'traveler') return '<svg ' + c + '><polygon points="10,2.5 16.5,6.2 16.5,13.8 10,17.5 3.5,13.8 3.5,6.2"/><circle cx="10" cy="8.5" r="2.2"/><path d="M6.8 14.2A3.6 3.6 0 0 1 13.2 14.2"/></svg>';
      if (kind === 'journal') return '<svg ' + c + '><rect x="4" y="3" width="12" height="14" rx="1.2"/><line x1="7.5" y1="6.8" x2="12.5" y2="6.8"/><line x1="7.5" y1="10" x2="12.5" y2="10"/><line x1="7.5" y1="13.2" x2="10.8" y2="13.2"/></svg>';
      return '<svg ' + c + '><polygon points="3.5,5.5 8,4 12,5.5 16.5,4 16.5,14.5 12,16 8,14.5 3.5,16"/><line x1="8" y1="4" x2="8" y2="14.5"/><line x1="12" y1="5.5" x2="12" y2="16"/></svg>';
    }

    function compassDialSvg(headingDeg) {
      const rad = ((Number(headingDeg || 0) - 24) * Math.PI) / 180;
      const cx = 22, cy = 22;
      const nx = cx + Math.sin(rad) * 11, ny = cy - Math.cos(rad) * 11;
      const sx = cx - Math.sin(rad) * 10, sy = cy + Math.cos(rad) * 10;
      const px = Math.cos(rad) * 2.6, py = Math.sin(rad) * 2.6;
      return '<svg viewBox="0 0 44 44" width="42" height="42" aria-hidden="true">'
        + '<circle cx="22" cy="22" r="19" fill="#0d2430" stroke="rgba(215,178,114,0.45)" stroke-width="1"/>'
        + '<text x="22" y="9.5" text-anchor="middle" fill="#ff855e" font-size="6.8" font-weight="700">N</text>'
        + '<text x="22" y="39" text-anchor="middle" fill="#b4c8c9" font-size="6.4" font-weight="700">S</text>'
        + '<text x="37" y="24.3" text-anchor="middle" fill="#b4c8c9" font-size="6.4" font-weight="700">E</text>'
        + '<text x="7" y="24.3" text-anchor="middle" fill="#b4c8c9" font-size="6.4" font-weight="700">W</text>'
        + '<polygon points="' + nx.toFixed(1) + ',' + ny.toFixed(1) + ' ' + (cx + px).toFixed(1) + ',' + (cy + py).toFixed(1) + ' ' + (cx - px).toFixed(1) + ',' + (cy - py).toFixed(1) + '" fill="#d4523b"/>'
        + '<polygon points="' + sx.toFixed(1) + ',' + sy.toFixed(1) + ' ' + (cx + px).toFixed(1) + ',' + (cy + py).toFixed(1) + ' ' + (cx - px).toFixed(1) + ',' + (cy - py).toFixed(1) + '" fill="#d7b272"/>'
        + '<circle cx="22" cy="22" r="2.2" fill="#fff4d9"/></svg>';
    }

    function circularParchmentMinimapSvg(mm, headingDeg) {
      const cx = 62, cy = 62, r = 60;
      const parts = [
        '<defs><radialGradient id="fpParchGrad" cx="46%" cy="40%" r="64%"><stop offset="0%" stop-color="#c3be91"/><stop offset="62%" stop-color="#8b8e68"/><stop offset="100%" stop-color="#4e5942"/></radialGradient><clipPath id="fpMiniClip"><circle cx="62" cy="62" r="59"/></clipPath></defs>',
        '<circle cx="62" cy="62" r="60" fill="url(#fpParchGrad)"/><g clip-path="url(#fpMiniClip)">',
        '<path d="M-8 38 Q 24 22, 54 44 T 130 34 L 130 130 L -8 130 Z" fill="rgba(76,88,60,0.42)"/>',
        '<path d="M6 16 Q 42 54, 82 32 T 132 72" fill="none" stroke="rgba(64,124,132,0.72)" stroke-width="5" stroke-linecap="round"/>',
        '<path d="M18 112 Q 44 74, 62 62 T 104 20" fill="none" stroke="rgba(232,216,174,0.72)" stroke-width="3.2" stroke-linecap="round"/>',
        '<path d="M12 68 Q 52 56, 114 78" fill="none" stroke="rgba(232,216,174,0.48)" stroke-width="2.2" stroke-linecap="round"/>',
        '<circle cx="62" cy="62" r="42" fill="none" stroke="rgba(255,244,217,0.20)" stroke-width="1"/>',
        '<circle cx="62" cy="62" r="22" fill="none" stroke="rgba(255,244,217,0.16)" stroke-width="1"/>',
      ];
      for (const b of (mm?.blips || [])) {
        let bx = Number(b.rel_x ?? 0) / 52.0, bz = Number(b.rel_z ?? 0) / 52.0;
        const len = Math.hypot(bx, bz);
        if (len > 0.78) { bx = (bx / len) * 0.78; bz = (bz / len) * 0.78; }
        const fill = b.kind === 'portal' ? '#8de1cf' : b.kind === 'hostile' ? '#ff855e' : '#ffcf8c';
        parts.push('<circle cx="' + (cx + bx * r).toFixed(1) + '" cy="' + (cy + bz * r).toFixed(1) + '" r="3.4" fill="' + fill + '" stroke="#091c25" stroke-width="1"/>');
      }
      const rad = (Number(mm?.heading_deg ?? headingDeg ?? 0) * Math.PI) / 180;
      const fx = Math.sin(rad), fy = -Math.cos(rad), rx = Math.cos(rad), ry = Math.sin(rad);
      const pts = [
        (cx + fx * 8).toFixed(1) + ',' + (cy + fy * 8).toFixed(1),
        (cx - fx * 4.5 + rx * 4.8).toFixed(1) + ',' + (cy - fy * 4.5 + ry * 4.8).toFixed(1),
        (cx - fx * 1.8).toFixed(1) + ',' + (cy - fy * 1.8).toFixed(1),
        (cx - fx * 4.5 - rx * 4.8).toFixed(1) + ',' + (cy - fy * 4.5 - ry * 4.8).toFixed(1),
      ].join(' ');
      parts.push('<polygon points="' + pts + '" fill="#fff4d9" stroke="#091c25" stroke-width="1"/></g>');
      return '<svg class="fp-minimap-svg" viewBox="0 0 124 124" aria-hidden="true">' + parts.join('') + '</svg>';
    }

    function renderTitleUi(cfg = {}) {
      const host = document.getElementById('freeport-hud');
      const activeBlade = Number(cfg.activeBlade ?? 0);
      const blades = [
        { key: 'continue', label: '继续旅途' },
        { key: 'new', label: '新的开始' },
        { key: 'load', label: '读取存档' },
        { key: 'coop', label: '多人联机' },
        { key: 'settings', label: '设置' },
      ];
      host.innerHTML = '<section class="fp-title-stage" data-hud-island="title">'
        + '<img class="fp-title-keyart" src="/freeport.webp" alt="Freeport at Sundown"/>'
        + '<div class="fp-title-scrim"></div><div class="fp-title-vignette"></div>'
        + '<div class="fp-title-column"><div class="fp-title-hero">'
        + crownSvg('fp-title-crown')
        + '<h1 class="fp-title-heading">烬冠之门</h1>'
        + '<p class="fp-title-en">CHRONICLES OF THE CINDER CROWN</p>'
        + '<div class="fp-title-divider"><span class="fp-title-divider__line"></span><span class="fp-title-divider__dot"></span><span class="fp-title-divider__diamond"></span><span class="fp-title-divider__dot"></span><span class="fp-title-divider__line"></span></div>'
        + '<nav class="fp-title-blades">' + blades.map((b, i) => '<div class="fp-title-blade ' + (i === activeBlade ? 'is-active' : '') + '"><span class="fp-title-blade__left"><span class="fp-title-blade__icon">' + menuBladeIconSvg(b.key) + '</span><span>' + esc(b.label) + '</span></span>' + (i === activeBlade ? '<span class="fp-title-blade__chev">&gt;</span>' : '') + '</div>').join('') + '</nav>'
        + '</div><footer class="fp-title-footer"><span class="fp-title-hex">' + menuBladeIconSvg('load') + '</span><span>已登记 3 名角色</span><span class="fp-title-footer__diamond"></span><span>2 个世界</span><span class="fp-title-footer__rule"></span><span class="fp-title-footer__ver fp-tabular">' + esc(cfg.versionStr || 'v0.5.0') + '</span></footer></div></section>';
    }

    function renderExploreHud(hud) {
      const host = document.getElementById('freeport-hud');
      const party = hud.party || [
        { id: 'thorin', name_zh: '索林', level: 8, hp: 62, max_hp: 74, mp: 42, max_mp: 50, portrait: 'hero_dwarf_ranger' },
        { id: 'erin', name_zh: '艾琳', level: 6, hp: 46, max_hp: 52, mp: 54, max_mp: 60, portrait: 'hero_woodelf_druid' },
        { id: 'kael', name_zh: '凯尔', level: 5, hp: 44, max_hp: 48, mp: 30, max_mp: 40, portrait: 'hero_human_mercenary' },
      ];
      const leader = party[0];
      const heading = Number(hud.headingDeg ?? 18);
      const slots = [
        { slot: 1, id: 'sword', pip: 'green' },
        { slot: 2, id: 'pickaxe', pip: '' },
        { slot: 3, id: 'bucket', pip: 'amber' },
        { slot: 4, id: 'hotpot', pip: '' },
        { slot: 5, id: 'water_staff', pip: 'green' },
        { slot: 6, id: 'ration', pip: '' },
        { slot: 7, id: 'fire_staff', pip: '' },
        { slot: 8, id: 'lantern', pip: '' },
        { slot: 9, id: 'bandage', pip: '' },
      ];
      const activeSlot = Number(hud.activeSlot ?? 1);
      const bucketRatio = Number(hud.bucketRatio ?? 0.65);

      host.innerHTML = ''
        + '<aside class="fp-tl-cluster">'
        +   '<div class="fp-party-rail" data-hud-island="party_rail">' + party.map((m, idx) => (
              '<div class="fp-party-card ' + (idx === 0 ? 'is-leader' : '') + '">'
              + '<img class="fp-party-card__img" src="/ui/portraits/' + esc(m.portrait) + '.webp" alt="' + esc(m.name_zh) + '"/>'
              + '<span class="fp-party-card__lv fp-tabular">L' + m.level + '</span>'
              + '<div class="fp-party-card__bars"><div class="fp-party-card__hp" style="width:' + (m.hp / m.max_hp * 100).toFixed(1) + '%"></div><div class="fp-party-card__mp" style="width:' + (m.mp / m.max_mp * 100).toFixed(1) + '%"></div></div></div>'
            )).join('') + '</div>'
        +   '<div class="fp-tl-chips">'
        +     '<div class="fp-rank-chip" data-hud-island="rank_chip">' + atlasSpriteHtml('guild_f', 16) + '<span>F阶</span></div>'
        +     '<div class="fp-weather-pill" data-hud-island="weather_pill">' + atlasSpriteHtml('seasons', 16) + '<span>初春</span><span class="fp-weather-pill__sep">|</span><span>天气晴朗</span></div>'
        +   '</div>'
        + '</aside>'
        + '<aside class="fp-tr-cluster">'
        +   '<div class="fp-tr-toolbar" data-hud-island="tr_toolbar">'
        +     '<span class="fp-icon-btn">' + toolbarSvg('bag') + '</span>'
        +     '<span class="fp-icon-btn">' + toolbarSvg('wardrobe') + '</span>'
        +     '<span class="fp-icon-btn">' + toolbarSvg('trophy') + '</span>'
        +     '<span class="fp-icon-btn">' + toolbarSvg('journal') + '</span>'
        +     '<span class="fp-icon-btn">' + toolbarSvg('key') + '</span>'
        +     '<span class="fp-compass-dial">' + compassDialSvg(heading) + '</span>'
        +   '</div>'
        +   '<div class="fp-shared-core-pill" data-hud-island="shared_core"><svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="#ffcf8c" stroke-width="1.4"><path d="M7 1.5L10.5 6.5L7 12.5L3.5 6.5Z"/></svg><span>共享核心</span></div>'
        +   '<div class="fp-minimap-wrap" data-hud-island="minimap">'
        +     '<div class="fp-minimap-ring-box"><div class="fp-minimap-ring">' + circularParchmentMinimapSvg(hud.minimap, heading) + '</div>'
        +       '<span class="fp-minimap-cardinal fp-minimap-cardinal--n">北</span><span class="fp-minimap-cardinal fp-minimap-cardinal--e">东</span><span class="fp-minimap-cardinal fp-minimap-cardinal--s">南</span><span class="fp-minimap-cardinal fp-minimap-cardinal--w">西</span>'
        +     '</div>'
        +     '<div class="fp-minimap-plaque"><div class="fp-minimap-plaque__title">' + esc(hud.districtZh || '水磨坊峡谷') + '</div><div class="fp-minimap-plaque__coords fp-tabular">' + esc(hud.coordsZh || '324, 468 [M]') + '</div></div>'
        +   '</div>'
        + '</aside>'
        + '<div class="fp-location-pin" data-hud-island="location"><svg class="fp-location-pin__icon" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 1.5C4.8 1.5 3.2 3.1 3.2 5.2C3.2 8.2 7 12.5 7 12.5C7 12.5 10.8 8.2 10.8 5.2C10.8 3.1 9.2 1.5 7 1.5Z"/><circle cx="7" cy="5.3" r="1.4" fill="currentColor"/></svg><span>' + esc(hud.locationPinZh || '灰帆自由港·水磨坊大道') + '</span></div>'
        + '<section class="fp-bottom-dock-wrap" data-hud-island="hotbar">'
        +   '<div class="fp-unified-dock"><span class="fp-dock-notch"></span>'
        +     '<div class="fp-dock-leader"><div class="fp-dock-avatar"><img src="/ui/portraits/' + esc(leader.portrait) + '.webp" alt=""/></div>'
        +       '<div class="fp-dock-vitals"><div class="fp-dock-hp-track"><div class="fp-dock-hp-fill" style="width:' + (leader.hp / leader.max_hp * 100).toFixed(1) + '%"></div><span class="fp-dock-hp-text fp-tabular">' + leader.hp + '/' + leader.max_hp + '</span></div><div class="fp-dock-sub-track"><div class="fp-dock-sub-fill" style="width:86%"></div></div></div>'
        +     '</div><span class="fp-dock-divider"></span>'
        +     '<div class="fp-hotbar-grid">' + slots.map((s) => (
                '<div class="fp-slot ' + (s.slot === activeSlot ? 'is-active' : '') + '"><span class="fp-slot__key fp-tabular">' + s.slot + '</span>' + atlasSpriteHtml(s.id, 30)
                + (s.pip === 'green' ? '<span class="fp-slot__pip"></span>' : (s.pip === 'amber' ? '<span class="fp-slot__pip fp-slot__pip--amber"></span>' : ''))
                + (s.id === 'bucket' && bucketRatio > 0.05 ? '<span class="fp-slot__meter"><span class="fp-slot__meter-fill" style="width:' + (bucketRatio * 100).toFixed(1) + '%"></span></span>' : '')
                + '</div>'
              )).join('') + '</div><span class="fp-dock-divider"></span>'
        +     '<div class="fp-dock-actions"><div class="fp-dock-chip">' + atlasSpriteHtml('mount', 16) + '<span>骑乘</span></div><div class="fp-dock-chip fp-dock-chip--compact">' + atlasSpriteHtml('pouch', 16) + '<span>+</span></div><div class="fp-dock-chip">' + atlasSpriteHtml('hourglass', 16) + '<span>回合</span></div></div>'
        +   '</div></section>'
        + '<div class="fp-dice-chip" data-hud-island="dice">' + atlasSpriteHtml('dice', 15) + '<span>骰录</span></div>';
    }

    function renderOtsDialogueAndJournalUi(cfg = {}) {
      const host = document.getElementById('freeport-hud');
      const entries = [
        { title: '灰帆港水磨坊引水复轮', tag: '奇遇', teal: false, desc: '沿南岬海门石拱与山城石阶巡勘山腰水脉，开启主闸令水轮复转并注满蓝石石槽。' },
        { title: '工匠阶梯台地悬拱巡礼', tag: '手作', teal: false, desc: '穿过下城石阶与双层石拱廊道，在工匠转角远眺双钟塔尖与东崖要塞天际线。' },
        { title: '南岬松林与岩拱生态志', tag: '生态', teal: true, desc: '海崖玄武岩与灰岩岩层间生有成片崖松与苔藓林地，可通达海湾商船泊位。' },
      ];
      const entriesHtml = entries.map((e) => (
        '<div class="fp-folio-entry"><span class="fp-wax-hex ' + (e.teal ? 'fp-wax-hex--teal' : '') + '">' + toolbarSvg(e.teal ? 'trophy' : 'journal') + '</span>'
        + '<div class="fp-entry-main"><div class="fp-entry-top"><span class="fp-entry-title">' + esc(e.title) + '</span><span class="fp-entry-tag">' + esc(e.tag) + '</span></div>'
        + '<div class="fp-entry-desc">' + esc(e.desc) + '</div></div></div>'
      )).join('');

      const folioHtml = '<section class="fp-folio-backdrop is-with-ots" data-hud-island="journal_folio">'
        + '<div class="fp-folio-shell">'
        +   '<aside class="fp-folio-spine"><div class="fp-spine-top">' + crownSvg('fp-spine-crown')
        +     '<nav class="fp-spine-tabs">'
        +       '<div class="fp-spine-tab"><span class="fp-spine-tab__icon">' + spineIconSvg('traveler') + '</span><span>行者</span></div>'
        +       '<div class="fp-spine-tab is-active"><span class="fp-spine-tab__icon">' + spineIconSvg('journal') + '</span><span>手札</span></div>'
        +       '<div class="fp-spine-tab"><span class="fp-spine-tab__icon">' + spineIconSvg('realm') + '</span><span>领地</span></div>'
        +     '</nav></div><span class="fp-spine-close">×</span></aside>'
        +   '<main class="fp-folio-body">'
        +     '<div class="fp-omen-banner"><img class="fp-omen-banner__bg" src="/freeport.webp" alt=""/><div class="fp-omen-banner__scrim"></div>'
        +       '<div class="fp-omen-banner__left"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg><span>星象沉静</span></div>'
        +       '<div class="fp-omen-banner__right">今日山风清朗，水脉畅通，循阶而上自有丰饶收获。</div></div>'
        +     '<div class="fp-parchment-grid">'
        +       '<article class="fp-parchment-card"><header class="fp-card-header"><div class="fp-card-title-wrap"><span class="fp-card-title-icon">' + toolbarSvg('journal') + '</span><h2 class="fp-card-title">行旅手札</h2></div><div class="fp-filter-chips"><span class="fp-filter-chip is-active">全部</span><span class="fp-filter-chip">奇遇</span><span class="fp-filter-chip">生态</span><span class="fp-filter-chip">手作</span></div></header><div class="fp-folio-entries">' + entriesHtml + '</div></article>'
        +       '<article class="fp-parchment-card fp-parchment-card--facing"><header class="fp-card-header"><div class="fp-card-title-wrap"><span class="fp-card-title-icon">' + toolbarSvg('key') + '</span><h2 class="fp-card-title">器物铭刻</h2></div></header>'
        +         '<div class="fp-artifact-tabs"><span class="fp-artifact-tab is-active">烬誓古剑</span><span class="fp-artifact-tab">橡木引水桶</span></div>'
        +         '<div class="fp-artifact-hero"><div class="fp-artifact-hero__left"><span class="fp-wax-hex">' + toolbarSvg('key') + '</span><span class="fp-artifact-name">烬誓古剑</span></div><span class="fp-entry-tag">个人铭刻</span></div>'
        +         '<div class="fp-artifact-meta"><div>出自 灰帆自由港山城</div><div>首持·索林·铜砧</div><div>现持·索林·铜砧</div></div>'
        +         '<div class="fp-artifact-chronicle"><div class="fp-artifact-eyebrow">所得纪事</div><div class="fp-artifact-line fp-tabular">铭刻于初春第 7 日</div><div class="fp-artifact-line">于水磨坊峡谷主闸复轮之役后淬火成铭</div></div></article>'
        +     '</div>'
        +     '<section class="fp-claim-strip"><div class="fp-claim-head"><div class="fp-claim-title">' + toolbarSvg('bag') + '<span>待领匣</span></div><span class="fp-claim-badge fp-tabular">1 件待领</span></div>'
        +       '<div class="fp-claim-row"><div class="fp-claim-item">' + atlasSpriteHtml('warhammer', 24) + '<span class="fp-claim-item__name">霜纹古锻锤</span><span class="fp-claim-item__tag">工匠会赏赐</span></div><span class="fp-claim-btn">领取</span></div></section>'
        +   '</main></div></section>';

      const otsHtml = '<article class="fp-ots-dialogue" data-hud-island="dialogue">'
        + '<div class="fp-ots-portrait"><img src="/ui/portraits/npc_blacksmith.webp" alt="磨坊总监托马斯"/></div>'
        + '<div class="fp-ots-main">'
        +   '<header class="fp-ots-head"><div class="fp-ots-speaker-row"><h2 class="fp-ots-name">磨坊总监托马斯</h2><span class="fp-ots-demeanor">沉稳</span><span class="fp-ots-role">铁砧工匠会·灰帆港水磨坊</span></div><span class="fp-close-circle">×</span></header>'
        +   '<p class="fp-ots-line">干得漂亮！主闸一开，整条峡谷水轮都跟着轰鸣起来，山腰石阶上的工坊也能借水力开磨了。按工匠会规矩，这份水磨坊工单与赏银由我为你签结。</p>'
        +   '<div class="fp-ots-chips"><span class="fp-ots-chip fp-ots-chip--primary">交付精磨面粉并结算工单</span><span class="fp-ots-chip">询问山城高阶工坊近况</span><span class="fp-ots-chip">暂别，稍后再来</span></div>'
        + '</div></article>';

      host.innerHTML = folioHtml + otsHtml;
    }

    function auditHud() {
      const host = document.getElementById('freeport-hud');
      const overflows = [];
      let blurViolations = 0;
      for (const el of host.querySelectorAll('*')) {
        if (el.tagName === 'IMG' || el.tagName === 'SVG' || el.closest('svg')) continue;
        const st = getComputedStyle(el);
        if ((st.backdropFilter && st.backdropFilter !== 'none') || (st.filter && st.filter.includes('blur'))) blurViolations += 1;
        if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) overflows.push({ cls: el.className, kind: 'x', sw: el.scrollWidth, cw: el.clientWidth });
        if (el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 2) overflows.push({ cls: el.className, kind: 'y', sh: el.scrollHeight, ch: el.clientHeight });
      }
      const islands = [...host.querySelectorAll('[data-hud-island]')].map((el) => {
        const r = el.getBoundingClientRect();
        return { id: el.getAttribute('data-hud-island'), x: r.left, y: r.top, right: r.right, bottom: r.bottom };
      });
      let overlaps = 0;
      for (let i = 0; i < islands.length; i += 1) {
        for (let j = i + 1; j < islands.length; j += 1) {
          const a = islands[i], b = islands[j];
          if ((a.id === 'journal_folio' && b.id === 'dialogue') || (a.id === 'dialogue' && b.id === 'journal_folio')) {
            // Check inner folio shell vs dialogue bar instead of full-screen backdrop
            const sh = host.querySelector('.fp-folio-shell')?.getBoundingClientRect();
            const dg = host.querySelector('.fp-ots-dialogue')?.getBoundingClientRect();
            if (sh && dg && sh.left < dg.right && sh.right > dg.left && sh.top < dg.bottom && sh.bottom > dg.top) overlaps += 1;
            continue;
          }
          if (a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y) overlaps += 1;
        }
      }
      const allText = host.textContent || '';
      const forbidden = ['60 FPS', '316 精雕', '0 Thrash', 'Rust 权威', '0 J 守恒', '0 模糊滤镜', 'Vertical Slice'];
      const debugHits = forbidden.filter((t) => allText.includes(t));
      const loadedImgs = [...host.querySelectorAll('img')].filter((im) => im.complete && im.naturalWidth > 0).length;
      const totalImgs = host.querySelectorAll('img').length;
      return { overflowCount: overflows.length, overflows: overflows.slice(0, 6), blurViolations, overlaps, debugHits, loadedImgs, totalImgs, atlasSprites: host.querySelectorAll('.fp-atlas-sprite').length };
    }

    async function preloadUi() {
      try {
        const r = await fetch('/ui/atlas/icon-manifest.json');
        if (r.ok) atlasManifest = await r.json();
      } catch (_e) {}
      const urls = Object.values(PAGE_URL_MAP).concat([
        '/freeport.webp',
        '/ui/portraits/hero_dwarf_ranger.webp',
        '/ui/portraits/hero_woodelf_druid.webp',
        '/ui/portraits/hero_human_mercenary.webp',
        '/ui/portraits/npc_blacksmith.webp',
      ]);
      await Promise.all(urls.map((u) => new Promise((res) => { const im = new Image(); im.onload = res; im.onerror = res; im.src = u; })));
    }

    window.__v05InitWorld = async function(worldCfg) {
      await preloadUi();
      if (worldCfg.aerialUniforms) {
        const au = worldCfg.aerialUniforms;
        if (au.aerial_beta0 != null) uAerial.uAerialBeta0.value = Number(au.aerial_beta0);
        if (au.aerial_scale_height_m != null) uAerial.uAerialScaleHeight.value = Number(au.aerial_scale_height_m);
        if (au.aerial_near_start_m != null) uAerial.uAerialNearStart.value = Number(au.aerial_near_start_m);
        if (Array.isArray(au.aerial_air_color)) uAerial.uAerialAirColor.value.setRGB(au.aerial_air_color[0], au.aerial_air_color[1], au.aerial_air_color[2], THREE.SRGBColorSpace);
        if (Array.isArray(au.aerial_sun_inscatter_color)) uAerial.uAerialSunInscatter.value.setRGB(au.aerial_sun_inscatter_color[0], au.aerial_sun_inscatter_color[1], au.aerial_sun_inscatter_color[2], THREE.SRGBColorSpace);
      }
      worldState = await buildLiveV05World(worldCfg);
      return worldState.stats;
    };

    window.__v05RenderShot = async function(shot) {
      const W = shot.width || 1920;
      const H = shot.height || 1080;
      renderer.setPixelRatio(1);
      renderer.setSize(W, H, false);

      if (shot.mode === 'title') {
        renderer.clear(true, true, true);
        renderTitleUi(shot.titleCfg || { versionStr: 'v0.5.0', activeBlade: 0 });
      } else {
        const { scene, skyDome, sunLight, fillLight } = worldState;
        const sunDir = new THREE.Vector3(...(shot.sunDir || [0.42, 0.50, -0.76])).normalize();
        uAerial.uAerialSunDir.value.copy(sunDir);
        if (shot.aerialBeta0 != null) uAerial.uAerialBeta0.value = Number(shot.aerialBeta0);
        if (shot.aerialNearStart != null) uAerial.uAerialNearStart.value = Number(shot.aerialNearStart);
        if (shot.aerialScaleHeight != null) uAerial.uAerialScaleHeight.value = Number(shot.aerialScaleHeight);
        if (shot.exposure != null) renderer.toneMappingExposure = Number(shot.exposure);

        const cam = new THREE.PerspectiveCamera(shot.fovDeg || 68, W / H, shot.near || 0.15, shot.far || 4800);
        cam.position.set(shot.camPos[0], shot.camPos[1], shot.camPos[2]);
        cam.lookAt(shot.camTarget[0], shot.camTarget[1], shot.camTarget[2]);
        cam.updateMatrixWorld(true);

        skyDome.position.copy(cam.position);

        // Anchor directional sun shadow frustum right on the shot's hero focus area
        const shFocus = shot.shadowCenter ? new THREE.Vector3(...shot.shadowCenter) : new THREE.Vector3().lerpVectors(cam.position, new THREE.Vector3(...shot.camTarget), 0.25);
        const shHalf = shot.shadowHalf || 85.0;
        sunLight.position.copy(shFocus).addScaledVector(sunDir, 180.0);
        sunLight.target.position.copy(shFocus);
        sunLight.target.updateMatrixWorld(true);
        sunLight.shadow.camera.left = -shHalf;
        sunLight.shadow.camera.right = shHalf;
        sunLight.shadow.camera.top = shHalf;
        sunLight.shadow.camera.bottom = -shHalf;
        sunLight.shadow.camera.updateProjectionMatrix();
        fillLight.position.copy(shFocus).addScaledVector(sunDir, -120.0).add(new THREE.Vector3(0, 65, 0));

        renderer.clear(true, true, true);
        renderer.render(scene, cam);

        if (shot.mode === 'ots_dialogue_journal') {
          renderOtsDialogueAndJournalUi(shot.dialogueCfg || {});
        } else {
          renderExploreHud(shot.hud || {});
        }
      }

      const imgs = [...document.querySelectorAll('#freeport-hud img')];
      await Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((r) => { im.onload = r; im.onerror = r; })));
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      return {
        ok: true,
        id: shot.id,
        width: W,
        height: H,
        tris: renderer.info.render.triangles,
        calls: renderer.info.render.calls,
        hudAudit: auditHud(),
      };
    };

    window.__v05Ready = true;
  </script>
</body>
</html>`;
}

function startLocalV05Server({ threeRoot, dumpBinPath, glbRegistry }) {
  const html = buildV05Webgl2Html();
  const hudCssPath = path.join(__dirname, 'lib', 'freeport-hud-overlay.css');
  const tokensCssPath = path.join(REPO_ROOT, 'src', 'ui', 'design', 'tokens.css');
  const portraitsDir = path.join(REPO_ROOT, 'godot', 'assets', 'ui', 'portraits');
  const atlasDir = path.join(REPO_ROOT, 'godot', 'assets', 'ui', 'atlas');
  const freeportWebpPath = fs.existsSync(path.join(REPO_ROOT, 'src', 'title', 'freeport.webp'))
    ? path.join(REPO_ROOT, 'src', 'title', 'freeport.webp')
    : path.join(REPO_ROOT, 'godot', 'assets', 'ui', 'freeport.webp');

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        const p = reqUrl.pathname;
        const sendFile = (absPath, mime = null) => {
          if (!absPath || !fs.existsSync(absPath)) { res.writeHead(404); res.end('Not Found'); return; }
          const ext = path.extname(absPath).toLowerCase();
          res.writeHead(200, { 'Content-Type': mime || MIME_TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
          fs.createReadStream(absPath).pipe(res);
        };
        if (p === '/' || p === '/index.html') {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(html);
        } else if (p === '/tokens.css') sendFile(tokensCssPath, 'text/css; charset=utf-8');
        else if (p === '/freeport-hud-overlay.css') sendFile(hudCssPath, 'text/css; charset=utf-8');
        else if (p === '/freeport.webp') sendFile(freeportWebpPath, 'image/webp');
        else if (p.startsWith('/ui/portraits/')) {
          const resolved = path.resolve(portraitsDir, path.basename(p.slice('/ui/portraits/'.length)));
          if (!resolved.startsWith(portraitsDir + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
          sendFile(resolved);
        } else if (p.startsWith('/ui/atlas/')) {
          const resolved = path.resolve(atlasDir, path.basename(p.slice('/ui/atlas/'.length)));
          if (!resolved.startsWith(atlasDir + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
          sendFile(resolved);
        } else if (p === '/dump.bin') sendFile(dumpBinPath, 'application/octet-stream');
        else if (p === '/glb') {
          const idx = Number(reqUrl.searchParams.get('id'));
          sendFile((Number.isInteger(idx) && idx >= 0 && idx < glbRegistry.length) ? glbRegistry[idx] : null, 'model/gltf-binary');
        } else if (p.startsWith('/vendor/three/')) {
          const resolved = path.resolve(threeRoot, p.slice('/vendor/three/'.length));
          if (!resolved.startsWith(threeRoot + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
          sendFile(resolved);
        } else {
          res.writeHead(404); res.end('Not Found');
        }
      } catch (err) {
        res.writeHead(500); res.end(String(err?.message || err));
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function buildSixV05ProofShots(outDir, width, height) {
  const mkExploreShot = ({ id, file, camPos, camTarget, fovDeg, far, sunDir, shadowCenter, shadowHalf, aerialBeta0, aerialNearStart, districtZh, locationPinZh, coordsZh, blips }) => ({
    id,
    outPath: path.join(outDir, file),
    mode: 'explore',
    width,
    height,
    camPos,
    camTarget,
    fovDeg: fovDeg ?? 68,
    near: 0.18,
    far: far ?? 4800,
    sunDir: sunDir || [0.46, 0.48, -0.75],
    shadowCenter,
    shadowHalf: shadowHalf ?? 90,
    aerialBeta0: aerialBeta0 ?? 0.00032,
    aerialNearStart: aerialNearStart ?? 185,
    exposure: 1.12,
    hud: {
      headingDeg: makeHeadingDeg(camPos, camTarget),
      districtZh,
      locationPinZh,
      coordsZh,
      activeSlot: 1,
      bucketRatio: 0.85,
      minimap: { heading_deg: makeHeadingDeg(camPos, camTarget), blips: blips || [] },
    },
  });

  return [
    {
      id: '01_freeport_title',
      outPath: path.join(outDir, 'seed_v050_01_freeport_title.png'),
      mode: 'title',
      width,
      height,
      titleCfg: { versionStr: 'v0.5.0', activeBlade: 0 },
    },
    mkExploreShot({
      id: '02_hydromill_hillside_h1',
      file: 'seed_v050_02_hydromill_hillside_h1.png',
      // Live Hydro-Mill forecourt view framing full spinning waterwheel, cascading waterfall, sluice archway, plunge trough, Tomas & rising stepped hillside terraces, pines & upper buildings!
      camPos: [-308.5, 36.8, -463.5],
      camTarget: [-301.5, 40.6, -508.0],
      fovDeg: 72,
      sunDir: [0.62, 0.44, 0.65],
      shadowCenter: [-304.0, 38.0, -490.0],
      shadowHalf: 78,
      aerialBeta0: 0.00028,
      districtZh: '水磨坊峡谷',
      locationPinZh: '灰帆自由港·水磨坊大道',
      coordsZh: '309, 464 [M]',
      blips: [
        { kind: 'quest', rel_x: -9, rel_z: -18 },
        { kind: 'npc', rel_x: -4, rel_z: -15 },
        { kind: 'portal', rel_x: 22, rel_z: -28 },
      ],
    }),
    mkExploreShot({
      id: '03_south_bluff_arch_h2',
      file: 'seed_v050_03_south_bluff_arch_h2.png',
      // H2 South Coastal Bluff Overlook (zero foreground clutter) framing stratified headland cliffs, walkable arch_south_bluff_sea_gate on right headland, dense pine forest, coastal bay, L05 Three-Arch Bridge & Harbor Brigantine!
      camPos: [-309.5, 32.0, -424.0],
      camTarget: [-234.0, 10.5, -298.0],
      fovDeg: 74,
      sunDir: [-0.54, 0.44, 0.72],
      shadowCenter: [-290.0, 18.0, -372.0],
      shadowHalf: 108,
      aerialBeta0: 0.00024,
      districtZh: '南岬观海崖',
      locationPinZh: '灰帆自由港·南岬海门崖道',
      coordsZh: '310, 424 [M]',
      blips: [
        { kind: 'quest', rel_x: -18, rel_z: 26 },
        { kind: 'portal', rel_x: 32, rel_z: 36 },
      ],
    }),
    mkExploreShot({
      id: '04_guild_corner_citadel_h3',
      file: 'seed_v050_04_guild_corner_citadel_h3.png',
      // H3 Mill-to-Guild Climbing Corner crest (zero foreground boulder occlusion) framing stepped hillside roofs, L13 Guildhall, unobstructed L18 twin bell spire, L17 Acropolis & L20 eastern keep + soaring alpine peaks!
      camPos: [-150.0, 62.0, -595.0],
      camTarget: [250.0, 152.0, -1145.0],
      fovDeg: 64,
      far: 4800,
      sunDir: [0.68, 0.40, 0.62],
      shadowCenter: [-120.0, 54.0, -645.0],
      shadowHalf: 115,
      aerialBeta0: 0.00026,
      aerialNearStart: 220,
      districtZh: '工匠阶梯台地',
      locationPinZh: '灰帆自由港·工匠阶梯转角',
      coordsZh: '150, 595 [M]',
      blips: [
        { kind: 'quest', rel_x: 30, rel_z: -34 },
        { kind: 'portal', rel_x: 16, rel_z: -14 },
      ],
    }),
    mkExploreShot({
      id: '05_market_climbing_stairs',
      file: 'seed_v050_05_market_climbing_stairs.png',
      // Unobstructed climbing perspective looking NNW across multi-tier sculpted hillside buildings (T36-T54), vaulted three-arch stone bridges (Y=42m & Y=50m), weathered ashlar retaining walls, pines & alpine peaks!
      camPos: [-204.0, 43.0, -456.0],
      camTarget: [-234.0, 50.5, -558.0],
      fovDeg: 68,
      sunDir: [0.64, 0.46, 0.61],
      shadowCenter: [-226.0, 44.0, -510.0],
      shadowHalf: 102,
      aerialBeta0: 0.00026,
      districtZh: '下城石阶长街',
      locationPinZh: '灰帆自由港·市集登城石阶',
      coordsZh: '204, 456 [M]',
      blips: [
        { kind: 'quest', rel_x: -14, rel_z: -28 },
        { kind: 'npc', rel_x: -8, rel_z: -16 },
      ],
    }),
    {
      id: '06_ots_dialogue_journal',
      outPath: path.join(outDir, 'seed_v050_06_ots_dialogue_journal.png'),
      mode: 'ots_dialogue_journal',
      width,
      height,
      camPos: [-150.0, 62.0, -595.0],
      camTarget: [250.0, 152.0, -1145.0],
      fovDeg: 64,
      near: 0.18,
      far: 4800,
      sunDir: [0.68, 0.40, 0.62],
      shadowCenter: [-120.0, 54.0, -645.0],
      shadowHalf: 115,
      aerialBeta0: 0.00026,
      aerialNearStart: 220,
      exposure: 1.12,
    },
  ];
}

async function main() {
  const args = parseCliArgs(process.argv);
  const dumpJsonPath = path.join(args.snapshotDir, 'v05_world_dump.json');
  const dumpBinPath = path.join(args.snapshotDir, 'v05_world_dump.bin');
  if (!fs.existsSync(dumpJsonPath) || !fs.existsSync(dumpBinPath)) {
    throw new Error(`Missing v0.5 snapshot pack at ${args.snapshotDir} — run headless_export_v05_snapshot.gd first!`);
  }

  const pw = resolvePlaywrightRuntime();
  if (!pw.available) throw new Error(`Playwright unavailable: ${pw.reason}`);
  const roots = resolveRepoRoots();
  const threeRoot = resolveThreeRoot(roots);
  if (!threeRoot) throw new Error('Three.js not found in node_modules/three');

  const dump = JSON.parse(fs.readFileSync(dumpJsonPath, 'utf8'));
  const glbIndex = new Map();
  const glbRegistry = [];
  const registerGlb = (absPath) => {
    if (!absPath) return null;
    let resolved = absPath;
    if (!fs.existsSync(resolved)) resolved = resolveAssetPath(path.basename(absPath), roots);
    if (!resolved || !fs.existsSync(resolved)) return null;
    if (!glbIndex.has(resolved)) {
      glbIndex.set(resolved, glbRegistry.length);
      glbRegistry.push(resolved);
    }
    return `/glb?id=${glbIndex.get(resolved)}`;
  };

  const glbInstances = [];
  for (const a of (dump.hydrated_assets || [])) {
    const url = registerGlb(a.glb_abs_path);
    if (!url) continue;
    glbInstances.push({ asset_id: a.asset_id, url, lod: a.lod ?? 0, mat4: a.mat4 });
  }

  const instancedGlbBatches = [];
  for (const b of (dump.instanced_glb_batches || [])) {
    const url = registerGlb(b.glb_abs_path);
    if (!url) continue;
    instancedGlbBatches.push({
      asset_id: b.asset_id,
      url,
      layer: b.layer,
      lod: b.lod ?? 2,
      category: b.category,
      count: b.count,
      xforms: b.xforms,
    });
  }

  let shots = buildSixV05ProofShots(args.outDir, args.width, args.height);
  if (args.onlyShots) {
    shots = shots.filter((s) => args.onlyShots.has(s.id));
  }
  fs.mkdirSync(args.outDir, { recursive: true });

  const { server, baseUrl } = await startLocalV05Server({ threeRoot, dumpBinPath, glbRegistry });

  const pyRunner = `
import json, sys
from playwright.sync_api import sync_playwright

cfg = json.loads(sys.stdin.read())
launch_args = [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-webgl",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--hide-scrollbars",
    "--mute-audio",
]
if cfg.get("executable_path") and not cfg.get("is_headless_shell"):
    launch_args.append("--headless=new")

results = []
console_errors = []
with sync_playwright() as p:
    kw = {"headless": True, "args": launch_args}
    if cfg.get("executable_path"):
        kw["executable_path"] = cfg["executable_path"]
    browser = p.chromium.launch(**kw)
    context = browser.new_context(
        viewport={"width": int(cfg["width"]), "height": int(cfg["height"])},
        device_scale_factor=1,
    )
    page = context.new_page()
    page.on("pageerror", lambda e: console_errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: console_errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    page.goto(cfg["base_url"], wait_until="domcontentloaded", timeout=45000)
    page.wait_for_function("() => window.__v05Ready === true", timeout=45000)

    world_stats = page.evaluate("(wcfg) => window.__v05InitWorld(wcfg)", cfg["world_cfg"])
    for shot in cfg["shots"]:
        meta = page.evaluate("(s) => window.__v05RenderShot(s)", shot)
        page.screenshot(path=shot["outPath"], type="png")
        results.append({"outPath": shot["outPath"], "meta": meta})
    browser.close()

print(json.dumps({"ok": True, "worldStats": world_stats, "results": results, "consoleErrors": console_errors}))
`;

  try {
    const t0 = performance.now();
    const stdinPayload = JSON.stringify({
      base_url: baseUrl,
      width: args.width,
      height: args.height,
      executable_path: pw.executablePath,
      is_headless_shell: pw.isHeadlessShell,
      world_cfg: {
        aerialUniforms: dump.aerial_uniforms || null,
        arrayMeshes: dump.array_meshes || [],
        multiMeshes: dump.multimeshes || [],
        glbInstances,
        instancedGlbBatches,
      },
      shots,
    });

    const stdout = await new Promise((resolve, reject) => {
      const child = spawn(pw.pythonBin, ['-c', pyRunner], { stdio: ['pipe', 'pipe', 'pipe'] });
      const outChunks = [];
      const errChunks = [];
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        reject(new Error('V05 WebGL2 proof render timed out after 300s'));
      }, 300000);
      child.stdout.on('data', (d) => outChunks.push(d));
      child.stderr.on('data', (d) => errChunks.push(d));
      child.on('close', (code) => {
        clearTimeout(timer);
        const outStr = Buffer.concat(outChunks).toString('utf8');
        const errStr = Buffer.concat(errChunks).toString('utf8');
        if (code !== 0) reject(new Error(`Playwright exited ${code}: ${errStr.trim() || outStr.trim()}`));
        else resolve(outStr);
      });
      child.stdin.end(stdinPayload);
    });

    const parsed = JSON.parse(stdout.trim());
    const elapsedMs = Math.round(performance.now() - t0);
    console.log('[V05-PROOF] World Loaded:', JSON.stringify(parsed.worldStats));
    for (const item of parsed.results) {
      const m = item.meta || {};
      const a = m.hudAudit || {};
      console.log(
        `[V05-PROOF] ${path.basename(item.outPath)} ${m.width}x${m.height}`
        + ` tris=${m.tris ?? 0} calls=${m.calls ?? 0}`
        + ` hud(ovf=${a.overflowCount ?? 0} ovl=${a.overlaps ?? 0} blur=${a.blurViolations ?? 0} dbg=${(a.debugHits || []).length} imgs=${a.loadedImgs ?? 0}/${a.totalImgs ?? 0} atlas=${a.atlasSprites ?? 0})`
      );
      if ((a.debugHits || []).length > 0) {
        throw new Error(`Debug copy violation in ${item.outPath}: ${a.debugHits.join(', ')}`);
      }
      if ((a.blurViolations || 0) > 0) {
        throw new Error(`Blur violation in ${item.outPath}`);
      }
    }
    if ((parsed.consoleErrors || []).length > 0) {
      console.warn('[V05-PROOF] Console errors:', parsed.consoleErrors.join(' | '));
    }
    console.log(`[V05-PROOF] Completed ${parsed.results.length} shots in ${elapsedMs}ms -> ${args.outDir}`);
  } finally {
    await new Promise((r) => server.close(r));
  }
}

main().catch((err) => {
  console.error('[V05-PROOF] Fatal error:', err);
  process.exit(1);
});
