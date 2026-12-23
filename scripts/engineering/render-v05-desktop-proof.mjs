#!/usr/bin/env node
/**
 * Live v0.7.0 / v0.6.0 / v0.5.0 3D Hillside-City + Adaptive Alpine Horizon + Dense Pine Forest
 * Headless Chromium WebGL2 Diagnostic Proof Renderer (WP-060-B / WP-070-F).
 *
 * Strictly zero-window / zero-Dock-bounce macOS privacy compliant (`headless: true`,
 * `chrome-headless-shell`, ANGLE SwiftShader WebGL2).
 *
 * Honest Provenance:
 *   This tool renders a `WebGL2 Reconstruction (Chromium)` diagnostic replay from live
 *   Godot `--headless` scene geometry exports and NEVER claims equivalence to native
 *   Godot 4.7 Forward+ (Metal/Vulkan/D3D12). Every exported PNG embeds honest provenance
 *   metadata (`ProofBackend`, `NativeGodotForwardPlus=false`, `ForwardPlusEquivalent=false`,
 *   `LightingMode`, live `GL_RENDERER`), and every run writes `proof_metrics.json` with
 *   `unsupported_features`, `fidelity_warnings`, same-material lit/shadow contrast ratios,
 *   and non-sky crushed-black telemetry.
 *
 * Lighting Modes:
 *   - `diagnostic` (DEFAULT): Inherits actual snapshot `effective_lighting` / `lighting_frame`
 *     unmodified. Strictly FORBIDS sun auto-rotation and artistic overrides.
 *   - `art_preview` (EXPLICIT): Applies fixed golden-hour artistic preset and explicitly
 *     tags all outputs as artistic preview.
 *
 * Consumes:
 *   - Per-camera snapshots: `scratch/v06_scene_snapshots/<camera_id>/` (WP-060-A / WP-070-E)
 *   - Legacy fallback:      `scratch/v05_scene_snapshot/`
 *
 * Usage:
 *   node scripts/engineering/render-v05-desktop-proof.mjs \
 *     [--snapshot-dir scratch/v06_scene_snapshots] \
 *     [--out-dir /path/to/out] \
 *     [--mode diagnostic|art_preview] \
 *     [--strict-materials] \
 *     [--no-hud] \
 *     [--diagnostics] \
 *     [--shots 02_hydromill_hillside_h1,04_guild_corner_citadel_h3] \
 *     [--use-snapshot-sun]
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
} from './render-desktop-fp-proof.mjs';
import {
  PROOF_BACKEND_LABEL,
  PROOF_LIGHTING_MODES,
  DIAGNOSTIC_MODES,
  GOLDEN_HOUR_LIGHTING_PRESET,
  resolveLightingFrame,
  resolveProofLighting,
  vectorAngleDeg,
} from './v06-proof-lighting.mjs';
import {
  resolveProofMaterial,
  collectFidelityWarnings,
  extractUnsupportedFeatures,
} from './v07-proof-materials.mjs';

export {
  resolveProofMaterial,
  resolveProofLighting,
  collectFidelityWarnings,
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const DEFAULT_V06_SNAPSHOT_DIR = path.join(REPO_ROOT, 'scratch', 'v06_scene_snapshots');
const DEFAULT_V05_SNAPSHOT_DIR = path.join(REPO_ROOT, 'scratch', 'v05_scene_snapshot');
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

// ============================================================================
// 1. CLI Parsing, Per-Camera v0.6 Snapshot Discovery & Strict GLB Validation
// ============================================================================

export function parseCliArgs(argv) {
  const args = {
    snapshotDir: null,
    outDir: DEFAULT_OUT_DIR,
    metricsOut: null,
    width: 1920,
    height: 1080,
    onlyShots: null,
    noHud: false,
    diagnostics: false,
    honorSnapshotSun: false,
    lightingMode: 'diagnostic',
    strictMaterials: false,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const k = argv[i];
    if (k === '--snapshot-dir' && argv[i + 1]) args.snapshotDir = path.resolve(argv[++i]);
    else if (k === '--out-dir' && argv[i + 1]) args.outDir = path.resolve(argv[++i]);
    else if (k === '--metrics-out' && argv[i + 1]) args.metricsOut = path.resolve(argv[++i]);
    else if (k === '--width' && argv[i + 1]) args.width = Number(argv[++i]) || 1920;
    else if (k === '--height' && argv[i + 1]) args.height = Number(argv[++i]) || 1080;
    else if (k === '--shots' && argv[i + 1]) args.onlyShots = new Set(argv[++i].split(',').map((s) => s.trim()).filter(Boolean));
    else if (k === '--no-hud') args.noHud = true;
    else if (k === '--diagnostics') args.diagnostics = true;
    else if (k === '--use-snapshot-sun') args.honorSnapshotSun = true;
    else if (k === '--mode' && argv[i + 1]) {
      const m = String(argv[++i]).trim().toLowerCase();
      if (!PROOF_LIGHTING_MODES.includes(m)) {
        throw new Error(`Invalid --mode "${m}"; expected one of: ${PROOF_LIGHTING_MODES.join(', ')}`);
      }
      args.lightingMode = m;
    } else if (k === '--art-preview') args.lightingMode = 'art_preview';
    else if (k === '--strict-materials') args.strictMaterials = true;
  }
  return args;
}

function makeHeadingDeg(camPos, camTarget) {
  const dx = camTarget[0] - camPos[0];
  const dz = camTarget[2] - camPos[2];
  return Math.round(((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360);
}

function findDumpPairInDir(dirPath) {
  if (!dirPath || !fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) return null;
  const candidates = [
    ['v06_world_dump.json', 'v06_world_dump.bin'],
    ['v05_world_dump.json', 'v05_world_dump.bin'],
    ['world_dump.json', 'world_dump.bin'],
  ];
  for (const [jsonName, binName] of candidates) {
    const jp = path.join(dirPath, jsonName);
    const bp = path.join(dirPath, binName);
    if (fs.existsSync(jp) && fs.existsSync(bp)) {
      return { dir: dirPath, jsonPath: jp, binPath: bp };
    }
  }
  return null;
}

const CAMERA_ALIAS_GROUPS = [
  ['02_hydromill_hillside_h1', 'h1', 'hydromill', 'hydromill_h1'],
  ['03_south_bluff_arch_h2', 'h2', 'south_bluff', 'south_bluff_h2'],
  ['04_guild_corner_citadel_h3', 'h3', 'guild_corner', 'guild_corner_h3'],
  ['05_market_climbing_stairs', 'market', 'h5', 'market_stairs', 'market_climbing_stairs'],
  ['06_ots_dialogue_journal', 'ots', 'dialogue', 'h3'],
];

function canonicalizeCameraKey(rawKey) {
  const low = String(rawKey || '').trim().toLowerCase();
  for (const group of CAMERA_ALIAS_GROUPS) {
    if (group.includes(low)) return group[0];
  }
  return low;
}

/**
 * Resolves either:
 *   1. Per-camera WP-060-A snapshot root (`scratch/v06_scene_snapshots/<cam>/`), OR
 *   2. Legacy single snapshot pack (`scratch/v05_scene_snapshot/`).
 */
export function resolveSnapshotPlan(requestedDir, fallbackDir = DEFAULT_V05_SNAPSHOT_DIR) {
  const tryPerCameraRoot = (rootDir) => {
    if (!rootDir || !fs.existsSync(rootDir) || !fs.statSync(rootDir).isDirectory()) return null;
    const direct = findDumpPairInDir(rootDir);
    if (direct) {
      return {
        mode: 'single_snapshot',
        rootDir,
        defaultEntry: { key: 'default', cameraId: 'default', ...direct },
        byCameraKey: new Map([['default', { key: 'default', cameraId: 'default', ...direct }]]),
      };
    }

    const byCameraKey = new Map();
    const rawEntries = [];

    // Optional manifest index (WP-060-A may emit manifest.json / v06_snapshots_manifest.json)
    for (const mfName of ['v06_snapshots_manifest.json', 'manifest.json', 'index.json']) {
      const mfPath = path.join(rootDir, mfName);
      if (!fs.existsSync(mfPath)) continue;
      try {
        const mf = JSON.parse(fs.readFileSync(mfPath, 'utf8'));
        const list = Array.isArray(mf?.cameras) ? mf.cameras : (Array.isArray(mf?.snapshots) ? mf.snapshots : []);
        for (const item of list) {
          const cid = String(item.camera_id || item.id || item.dir || '').trim();
          if (!cid) continue;
          const subDir = path.resolve(rootDir, item.dir || item.subdir || cid);
          const pair = findDumpPairInDir(subDir);
          if (pair) {
            const entry = { key: cid, cameraId: cid, ...pair };
            rawEntries.push(entry);
            byCameraKey.set(cid.toLowerCase(), entry);
            byCameraKey.set(canonicalizeCameraKey(cid), entry);
          }
        }
      } catch (_err) {
        // Continue to directory scan
      }
    }

    for (const ent of fs.readdirSync(rootDir, { withFileTypes: true })) {
      if (!ent.isDirectory()) continue;
      const subDir = path.join(rootDir, ent.name);
      const pair = findDumpPairInDir(subDir);
      if (!pair) continue;
      const key = ent.name;
      if (!byCameraKey.has(key.toLowerCase())) {
        const entry = { key, cameraId: key, ...pair };
        rawEntries.push(entry);
        byCameraKey.set(key.toLowerCase(), entry);
        byCameraKey.set(canonicalizeCameraKey(key), entry);
      }
    }

    if (rawEntries.length === 0) return null;
    return {
      mode: 'per_camera_v06',
      rootDir,
      defaultEntry: rawEntries[0],
      entries: rawEntries,
      byCameraKey,
    };
  };

  if (requestedDir) {
    const plan = tryPerCameraRoot(requestedDir);
    if (!plan) {
      throw new Error(`No valid v0.6 per-camera or v0.5 single snapshot found at ${requestedDir}`);
    }
    return plan;
  }

  const v06Plan = tryPerCameraRoot(DEFAULT_V06_SNAPSHOT_DIR);
  if (v06Plan) return v06Plan;

  const v05Plan = tryPerCameraRoot(fallbackDir);
  if (v05Plan) return v05Plan;

  throw new Error(
    `Missing snapshot pack: checked ${DEFAULT_V06_SNAPSHOT_DIR} and fallback ${fallbackDir}. Run headless_export_v05_snapshot.gd first.`
  );
}

/**
 * Resolves EVERY GLB asset referenced by a snapshot dump.
 * STRICT ZERO-SILENT-SKIP CONTRACT: throws loudly if ANY referenced GLB is missing!
 */
export function collectSnapshotGlbBindings(dump, roots, sharedGlbIndex, sharedGlbRegistry) {
  const missingGlbs = [];

  const registerGlbStrict = (absPath, assetId, sourceKind) => {
    if (!absPath) {
      missingGlbs.push({ asset_id: assetId || 'unknown', sourceKind, reason: 'empty_glb_path', glb_abs_path: '' });
      return null;
    }
    let resolved = absPath;
    if (!fs.existsSync(resolved)) {
      resolved = resolveAssetPath(path.basename(absPath), roots);
    }
    if (!resolved || !fs.existsSync(resolved)) {
      missingGlbs.push({ asset_id: assetId || path.basename(absPath), sourceKind, reason: 'file_not_found', glb_abs_path: absPath });
      return null;
    }
    if (!sharedGlbIndex.has(resolved)) {
      sharedGlbIndex.set(resolved, sharedGlbRegistry.length);
      sharedGlbRegistry.push(resolved);
    }
    return `/glb?id=${sharedGlbIndex.get(resolved)}`;
  };

  const glbInstances = [];
  for (const a of (dump.hydrated_assets || [])) {
    const url = registerGlbStrict(a.glb_abs_path, a.asset_id, 'hydrated_asset');
    if (url) {
      glbInstances.push({
        asset_id: a.asset_id,
        category: a.category || 'prop',
        node_path: a.node_path || '',
        url,
        lod: a.lod ?? a.lod_index ?? 0,
        cast_shadow: a.cast_shadow,
        receive_shadow: a.receive_shadow,
        mat4: a.mat4,
      });
    }
  }

  const instancedGlbBatches = [];
  for (const b of (dump.instanced_glb_batches || [])) {
    const url = registerGlbStrict(b.glb_abs_path, b.asset_id, 'instanced_glb_batch');
    if (url) {
      instancedGlbBatches.push({
        asset_id: b.asset_id,
        url,
        layer: b.layer,
        lod: b.lod ?? b.lod_index ?? 2,
        category: b.category || 'foliage',
        cast_shadow: b.cast_shadow,
        receive_shadow: b.receive_shadow,
        count: b.count,
        xforms: b.xforms,
        instance_custom: b.instance_custom,
      });
    }
  }

  if (missingGlbs.length > 0) {
    const preview = missingGlbs.slice(0, 8).map((m) => `${m.sourceKind}:${m.asset_id} (${m.reason}: ${m.glb_abs_path})`).join('; ');
    const err = new Error(`[WP-060-B] Strict GLB contract violation: ${missingGlbs.length} referenced GLB asset(s) missing (silent skip forbidden): ${preview}`);
    err.missingGlbs = missingGlbs;
    throw err;
  }

  return {
    glbInstances,
    instancedGlbBatches,
    missingGlbs: [],
    skippedGlbs: 0,
  };
}

// ============================================================================
// 2. Pure-Node PNG Provenance tEXt Chunk Injector (Honest Backend Labeling)
// ============================================================================

const CRC32_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32Bytes(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC32_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngTextChunk(keyword, text) {
  const kwBuf = Buffer.from(String(keyword), 'latin1');
  const txtBuf = Buffer.from(String(text), 'latin1');
  const data = Buffer.concat([kwBuf, Buffer.from([0]), txtBuf]);
  const type = Buffer.from('tEXt', 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32Bytes(Buffer.concat([type, data])), 0);
  return Buffer.concat([lenBuf, type, data, crcBuf]);
}

export function injectPngProvenanceText(pngBuffer, kvPairs) {
  if (!Buffer.isBuffer(pngBuffer) || pngBuffer.length < 33) return pngBuffer;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!pngBuffer.subarray(0, 8).equals(sig)) return pngBuffer;

  // Insert tEXt chunks right before IEND (last 12 bytes for standard PNG, or locate IEND cleanly)
  let offset = 8;
  let iendOffset = -1;
  while (offset + 12 <= pngBuffer.length) {
    const chunkLen = pngBuffer.readUInt32BE(offset);
    const chunkType = pngBuffer.subarray(offset + 4, offset + 8).toString('ascii');
    if (chunkType === 'IEND') {
      iendOffset = offset;
      break;
    }
    offset += 12 + chunkLen;
  }
  if (iendOffset < 0) return pngBuffer;

  const textChunks = Object.entries(kvPairs || {}).map(([k, v]) => makePngTextChunk(k, v));
  return Buffer.concat([
    pngBuffer.subarray(0, iendOffset),
    ...textChunks,
    pngBuffer.subarray(iendOffset),
  ]);
}

function stampPngFileProvenance(filePath, provenance) {
  if (!fs.existsSync(filePath)) return;
  const raw = fs.readFileSync(filePath);
  const stamped = injectPngProvenanceText(raw, {
    ProofBackend: provenance.backend || PROOF_BACKEND_LABEL,
    GLRenderer: provenance.gl_renderer || 'unknown',
    NativeGodotForwardPlus: 'false',
    ForwardPlusEquivalent: 'false',
    ProofChannel: provenance.channel || 'beauty',
    LightingMode: provenance.lighting_mode || 'diagnostic',
    LightingPreset: provenance.lighting_preset || 'diagnostic_snapshot_inherited',
    FidelityWarningCount: String(provenance.fidelity_warning_count ?? 0),
  });
  fs.writeFileSync(filePath, stamped);
}

// ============================================================================
// 3. Self-Contained v0.6 WebGL2 PBR + CSM + SSAO + Linear Haze + 6-Pass HTML App
// ============================================================================

export function buildV05Webgl2Html({ fileReplay = false } = {}) {
  const resourceRoot = fileReplay ? './' : '/';
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="proof-backend" content="${PROOF_BACKEND_LABEL}" />
  <title>The Seed v0.6.0 - WebGL2 Reconstruction (Chromium) Proof Renderer</title>
  <link rel="stylesheet" href="${resourceRoot}tokens.css" />
  <link rel="stylesheet" href="${resourceRoot}freeport-hud-overlay.css" />
  <style>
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
    #freeport-hud.is-hidden {
      display: none !important;
    }
  </style>
  <script type="importmap">
  {
    "imports": {
      "three": "${resourceRoot}vendor/three/build/three.module.js",
      "three/addons/": "${resourceRoot}vendor/three/examples/jsm/"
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
    import {
      PROOF_BACKEND_LABEL,
      PROOF_LIGHTING_MODES,
      DIAGNOSTIC_MODES,
      DIAGNOSTIC_MODE_INDEX,
      SEMANTIC_CLASSES,
      SEMANTIC_CLASS_BY_KEY,
      GOLDEN_HOUR_LIGHTING_PRESET,
      V06_AERIAL_GLSL_HELPERS,
      resolveProofLighting,
      vectorAngleDeg,
      classifyMeshSemanticId,
      createV06SharedUniforms,
      syncSharedUniformsFromFrame,
      patchMaterialWithV06Pipeline,
      buildGoldenHourEnvMap,
      createV06SkyDome,
      createV06CascadedShadowRig,
      createV07WaterMaterialForProfile,
      createV06WaterfallMaterial,
      createV06PostPipeline,
      queryHonestGlProvenance,
    } from '${resourceRoot}v06-proof-lighting.mjs';
    import {
      resolveProofMaterial,
      collectFidelityWarnings,
      createGrassBladeDataTexture,
      createVoxelLeafSprigDataTexture,
      normalizeCastShadowFlag,
      normalizeReceiveShadowFlag,
    } from '${resourceRoot}v07-proof-materials.mjs';
    const fileReplay = ${fileReplay};

    // ========================================================================
    // 1. WebGL2 Renderer, Honest Provenance & Shared v0.7 Lighting Uniforms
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
    // Scene passes render linear HDR to offscreen RGBA16F target; final post pass applies AgX/ACES/Linear + sRGB!
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(0x000000, 1);
    renderer.autoClear = false;

    const glProvenance = queryHonestGlProvenance(renderer);
    let currentFrame = resolveProofLighting({}, 'diagnostic');
    const sharedUniforms = createV06SharedUniforms(THREE, currentFrame);
    const postPipeline = createV06PostPipeline(THREE, renderer, 1920, 1080, sharedUniforms);

    // Cache aligned PMREM envMaps keyed by quantized sunDir + sky palette so envMap sun === active sunDir (<= 0.01 deg)
    const envMapCache = new Map();
    function getAlignedEnvMap(frame) {
      const sd = frame.sun.dir;
      const sh = frame.environment.skyHorizonSrgb || [0, 0, 0];
      const sz = frame.environment.skyZenithSrgb || [0, 0, 0];
      const key = [
        ...sd.map((v) => v.toFixed(4)),
        ...sh.map((v) => v.toFixed(3)),
        ...sz.map((v) => v.toFixed(3)),
      ].join(',');
      if (!envMapCache.has(key)) {
        envMapCache.set(key, buildGoldenHourEnvMap(THREE, renderer, frame));
      }
      return envMapCache.get(key);
    }

    // Flat unlit Semantic ID materials (15 classes: exact bit-for-bit sRGB codes when blitted from Linear RT!)
    const semanticMatFront = new Map();
    const semanticMatDouble = new Map();
    const semanticAlphaCutoutCache = new Map();
    for (const sc of SEMANTIC_CLASSES) {
      const col = new THREE.Color().setRGB(sc.rgb[0] / 255, sc.rgb[1] / 255, sc.rgb[2] / 255, THREE.LinearSRGBColorSpace);
      semanticMatFront.set(sc.id, new THREE.MeshBasicMaterial({ color: col, fog: false, toneMapped: false, side: THREE.FrontSide }));
      semanticMatDouble.set(sc.id, new THREE.MeshBasicMaterial({ color: col, fog: false, toneMapped: false, side: THREE.DoubleSide }));
    }

    // Alpha-scissor semantic ID override so grass cards cut out cleanly in semantic_ids too (zero rectangles!)
    function getSemanticMaterialForObject(clsId, origMat) {
      const singleMat = Array.isArray(origMat) ? origMat[0] : origMat;
      const isDouble = Array.isArray(origMat)
        ? origMat.some((m) => m?.side === THREE.DoubleSide)
        : (origMat?.side === THREE.DoubleSide);
      if (singleMat && singleMat.alphaTest > 0 && singleMat.map) {
        const ck = clsId + '|' + singleMat.map.uuid + '|' + singleMat.alphaTest.toFixed(3) + '|' + (isDouble ? '2' : '1');
        if (!semanticAlphaCutoutCache.has(ck)) {
          const sc = SEMANTIC_CLASSES[clsId] || SEMANTIC_CLASS_BY_KEY.prop;
          const col = new THREE.Color().setRGB(sc.rgb[0] / 255, sc.rgb[1] / 255, sc.rgb[2] / 255, THREE.LinearSRGBColorSpace);
          semanticAlphaCutoutCache.set(ck, new THREE.ShaderMaterial({
            side: isDouble ? THREE.DoubleSide : THREE.FrontSide,
            fog: false,
            toneMapped: false,
            uniforms: {
              tAlphaMap: { value: singleMat.map },
              uAlphaTest: { value: singleMat.alphaTest },
              uSemanticColor: { value: col },
            },
            vertexShader: \`
              varying vec2 vUv;
              void main() {
                vUv = uv;
                vec4 mv = vec4(position, 1.0);
                #ifdef USE_INSTANCING
                  mv = instanceMatrix * mv;
                #endif
                gl_Position = projectionMatrix * modelViewMatrix * mv;
              }
            \`,
            fragmentShader: \`
              uniform sampler2D tAlphaMap;
              uniform float uAlphaTest;
              uniform vec3 uSemanticColor;
              varying vec2 vUv;
              void main() {
                float a = texture2D(tAlphaMap, vUv).a;
                if (a < uAlphaTest) discard;
                gl_FragColor = vec4(uSemanticColor, 1.0);
              }
            \`,
          }));
        }
        return semanticAlphaCutoutCache.get(ck);
      }
      return (isDouble ? semanticMatDouble : semanticMatFront).get(clsId) || semanticMatFront.get(SEMANTIC_CLASS_BY_KEY.prop.id);
    }

    // ========================================================================
    // 2. Upgraded v0.6 Shaders (Linear HDR Pre-Tonemap Aerial + 3-Cascade CSM + Diagnostics)
    // ========================================================================

    // 2A. Semantic Geological-Strata Triplanar PBR Terrain
    function createTerrainV5Material() {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: currentFrame.environment.intensity,
        fog: false,
      });
      mat.customProgramCacheKey = () => 'seed-v06-semantic-terrain';
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, sharedUniforms);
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
            \${V06_AERIAL_GLSL_HELPERS}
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
              if (id == 1) { cl=vec3(0.32,0.34,0.38); cd=vec3(0.16,0.18,0.22); cv=vec3(0.24,0.26,0.30); bedM=4.0; basW=0.95; dryR=0.80; }
              else if (id == 2) { cl=vec3(0.56,0.57,0.60); cd=vec3(0.31,0.33,0.38); cv=vec3(0.67,0.66,0.68); bedM=4.8; basW=0.32; dryR=0.84; }
              else if (id == 3) { cl=vec3(0.40,0.42,0.46); cd=vec3(0.19,0.21,0.25); cv=vec3(0.30,0.32,0.32); bedM=1.5; basW=0.48; dryR=0.83; }
              else if (id == 4) { cl=vec3(0.72,0.54,0.34); cd=vec3(0.44,0.27,0.17); cv=vec3(0.63,0.39,0.23); bedM=2.0; basW=0.12; dryR=0.88; }
              else if (id == 5) { cl=vec3(0.52,0.47,0.39); cd=vec3(0.30,0.27,0.22); cv=vec3(0.42,0.38,0.31); bedM=1.5; basW=0.08; dryR=0.89; }
              else if (id == 6) { cl=vec3(0.50,0.48,0.44); cd=vec3(0.26,0.26,0.25); cv=vec3(0.40,0.38,0.35); bedM=1.5; basW=0.42; dryR=0.88; }
              else if (id == 7) { cl=vec3(0.60,0.56,0.49); cd=vec3(0.24,0.26,0.29); cv=vec3(0.45,0.39,0.32); bedM=3.0; basW=0.52; dryR=0.85; }
            }

            float evalCliffWall(vec2 uv, float basW, out float stBand, out float crev, out float fiss, out float bid) {
              float bw = (tFbm(vec2(uv.x*0.045, uv.y*0.04)) - 0.5) * 2.4;
              float sy = uv.y + bw;
              float bedIdx = floor(sy * 0.72);
              float bf = fract(sy * 0.72);
              float brnd = tHash21(vec2(bedIdx, 13.7));
              float bSeam = (1.0 - smoothstep(0.015, 0.095, min(bf, 1.0 - bf))) * (0.45 + 0.55 * tNoise(vec2(uv.x * 0.22, bedIdx * 3.1)));
              float cw = mix(3.4, 1.5, basW) * (0.75 + 0.50 * brnd);
              float bu = uv.x / cw + tFbm(vec2(uv.x * 0.14, sy * 0.18)) * 0.95;
              float vj = (1.0 - smoothstep(0.012, 0.048, min(fract(bu), 1.0 - fract(bu)))) * 0.42;
              bid = tHash21(vec2(floor(bu) + bedIdx * 0.37, bedIdx * 3.1 + 5.9));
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

            float shoreB = 1.0 - smoothstep(0.3, 2.4, vSeedWorldPos.y);
            float effWet = clamp(max(semWet, shoreB * (0.82 + 0.18 * tNoise(vSeedWorldPos.xz * 0.45))) * (1.0 - wSnow * 0.85), 0.0, 1.0);
            float terRough = clamp(0.92 * wGrass + dryR * wRock + 0.87 * wMoss + 0.62 * wSnow + 0.86 * wSand + 0.82 * wCob, 0.22, 0.96);
            if (effWet > 0.01) {
              albSrgb *= mix(1.0, 0.62, effWet * 0.80);
              terRough = mix(terRough, 0.22, effWet * 0.86);
            }

            vec3 albLin = srgbToLin(clamp(albSrgb, vec3(0.02), vec3(0.98)));
            float procAo = clamp(1.0 - triCrev * 0.36 - triFiss * 0.28, 0.44, 1.0);
            float terAo = clamp(procAo * mix(1.0, bakedAo, 0.72), 0.32, 1.0);
            // WP-070-F: Keep direct albedo un-occluded (matching Godot separate ALBEDO/AO channels)
            // so indirectDiffuse AO + screen-space AO do not double-crush shadows!
            diffuseColor.rgb = clamp(albLin, vec3(0.004), vec3(0.95));

            float terBump = ((stBand - 0.5) * (1.0 - triW.y) + (bladeCell - 0.5) * 0.35 * triW.y) * detailFade;
            vec3 terPerturbW = vec3(
              (tNoise(vSeedWorldPos.zy * 2.1) - 0.5) * 0.20,
              terBump * 0.16,
              (tNoise(vSeedWorldPos.xy * 2.1) - 0.5) * 0.20
            ) * detailFade;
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
            v06BakedAo = terAo;
            reflectedLight.indirectDiffuse *= terAo;
          \`);
      };
      return patchMaterialWithV06Pipeline(mat, sharedUniforms, {
        envMapIntensity: currentFrame.environment.intensity,
        cacheSuffix: 'v06-terrain-csm',
      });
    }

    // 2B. Adaptive Horizon Ring 1-3 Alpine Mountain Shader (Linear Pre-Tonemap Aerial, ZERO albedo-stage haze!)
    function createHorizonV5Material() {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.88,
        metalness: 0.0,
        envMapIntensity: currentFrame.environment.intensity,
        fog: false,
      });
      mat.customProgramCacheKey = () => 'seed-v06-horizon-aerial';
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, sharedUniforms);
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
            \${V06_AERIAL_GLSL_HELPERS}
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
            surfSrgb = mix(surfSrgb, vec3(0.90, 0.93, 0.96), horSnowMask * 0.80);

            diffuseColor.rgb = srgbToLin(clamp(surfSrgb, vec3(0.02), vec3(0.985)));
            float horRough = mix(0.89, 0.68, horSnowMask);
            vec3 horPerturbW = vec3(
              (cragMid - 0.5) * 0.22,
              (cragFine - 0.5) * 0.14,
              (cragCoarse - 0.5) * 0.22
            );
          \`)
          .replace('#include <roughnessmap_fragment>', \`
            #include <roughnessmap_fragment>
            roughnessFactor = horRough;
          \`)
          .replace('#include <normal_fragment_maps>', \`
            #include <normal_fragment_maps>
            normal = normalize(normal + (viewMatrix * vec4(horPerturbW, 0.0)).xyz);
          \`);
      };
      return patchMaterialWithV06Pipeline(mat, sharedUniforms, {
        envMapIntensity: currentFrame.environment.intensity,
        cacheSuffix: 'v06-horizon-csm',
      });
    }

    // 2C. MountainCityPatch & Capital Cobble / Ashlar Masonry Relief Shader
    function createCobbleReliefMaterial(opts = {}) {
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(opts.color?.[0] ?? 1, opts.color?.[1] ?? 1, opts.color?.[2] ?? 1),
        vertexColors: Boolean(opts.vertexColors),
        roughness: 0.82,
        metalness: 0.0,
        envMapIntensity: currentFrame.environment.intensity,
        side: opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
        fog: false,
      });
      const forcedMatId = Number.isFinite(opts.matId) ? opts.matId : 2;
      const forcedRole = Number.isFinite(opts.role) ? opts.role : 0.25;
      mat.customProgramCacheKey = () => 'seed-v06-cobble-relief';
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, sharedUniforms);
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
            \${V06_AERIAL_GLSL_HELPERS}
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
            vec3 vTint = pow(max(diffuseColor.rgb, vec3(0.001)), vec3(1.0 / 2.2));
            if (dot(vTint, vec3(1.0)) < 0.05) vTint = vec3(0.56, 0.52, 0.45);
            vec3 albSrgb = vTint;
            float cobAo = 1.0;
            vec3 cobPerturb = vec3(0.0);

            if (wn.y >= 0.55) {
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
            diffuseColor.rgb = srgbToLin(clamp(albSrgb, vec3(0.03), vec3(0.92))) * mix(1.0, cobAo, 0.22);
          \`)
          .replace('#include <normal_fragment_maps>', \`
            #include <normal_fragment_maps>
            normal = normalize(normal + (viewMatrix * vec4(cobPerturb, 0.0)).xyz);
          \`)
          .replace('#include <aomap_fragment>', \`
            #include <aomap_fragment>
            v06BakedAo = cobAo;
            reflectedLight.indirectDiffuse *= cobAo;
          \`);
      };
      return patchMaterialWithV06Pipeline(mat, sharedUniforms, {
        envMapIntensity: currentFrame.environment.intensity,
        cacheSuffix: 'v06-cobble-csm',
      });
    }

    // 2D. Water & Waterfall Shared Uniforms (Planar Reflection + Scene Depth + 3-Cascade Shadow Receiving)
    const waterUniforms = {
      uResolution: { value: new THREE.Vector2(1920, 1080) },
      uCameraNear: { value: 0.18 },
      uCameraFar: { value: 4800.0 },
      tSceneColor: { value: postPipeline.opaqueTarget.texture },
      tSceneDepth: { value: postPipeline.opaqueTarget.depthTexture },
      tPlanarRefl: { value: postPipeline.waterReflTarget.texture },
      uPlanarReflMatrix: { value: new THREE.Matrix4() },
      uPlanarReflValid: { value: 0.0 },
      uPlanarWaterY: { value: currentFrame.water.planarWaterY },
      uWaterAbsorption: { value: new THREE.Vector3(...currentFrame.water.absorptionRgb) },
      uWaterShallowCol: { value: new THREE.Color(...currentFrame.water.shallowLinear) },
      uWaterDeepCol: { value: new THREE.Color(...currentFrame.water.deepLinear) },
      uWaterFoamDepthM: { value: currentFrame.water.foamDepthM },
      uSunColorLin: { value: new THREE.Color(...currentFrame.sun.colorLinear) },
      uSunIntensity: { value: currentFrame.sun.intensity },
      uWaterShadowMap0: { value: null },
      uWaterShadowMap1: { value: null },
      uWaterShadowMap2: { value: null },
      uWaterShadowMat0: { value: new THREE.Matrix4() },
      uWaterShadowMat1: { value: new THREE.Matrix4() },
      uWaterShadowMat2: { value: new THREE.Matrix4() },
      uWaterShadowBias: { value: new THREE.Vector3(...currentFrame.shadows.biases) },
      uWaterShadowMapSize: { value: currentFrame.shadows.mapSize },
      uWaterShadowsReady: { value: 0.0 },
    };

    const sharedTerrainV5Mat = createTerrainV5Material();
    const sharedHorizonV5Mat = createHorizonV5Material();
    const sharedWaterfallMat = createV06WaterfallMaterial(THREE, sharedUniforms, waterUniforms);
    const sharedCobbleStreetMat = createCobbleReliefMaterial({ matId: 2, role: 0.25 });
    const sharedCobbleWallMat = createCobbleReliefMaterial({ matId: 3, role: 0.0 });

    // WP-070-F: Procedural 32x32 botanical grass-blade & leaf-sprig alpha cutout textures (1:1 Godot match)
    const grassBladeTex = createGrassBladeDataTexture(THREE, { isWildflower: false });
    const wildflowerBladeTex = createGrassBladeDataTexture(THREE, { isWildflower: true });
    const voxelLeafSprigTex = createVoxelLeafSprigDataTexture(THREE);
    const foliageCardMatCache = new Map();
    const waterDomainMatCache = new Map();
    let missingMaterialErrorMat = null;

    function getMissingMaterialErrorMat() {
      if (!missingMaterialErrorMat) {
        missingMaterialErrorMat = patchMaterialWithV06Pipeline(new THREE.MeshStandardMaterial({
          color: new THREE.Color(1.0, 0.0, 0.85),
          emissive: new THREE.Color(0.35, 0.0, 0.28),
          emissiveIntensity: 1.0,
          roughness: 0.9,
          metalness: 0.0,
          side: THREE.DoubleSide,
          envMapIntensity: currentFrame.environment.intensity,
        }), sharedUniforms, { envMapIntensity: currentFrame.environment.intensity, cacheSuffix: 'v07-missing-mat-err' });
      }
      return missingMaterialErrorMat;
    }

    function getOrCreateWaterMaterial(resolved) {
      if (resolved.kind === 'waterfall') return sharedWaterfallMat;
      const cacheKey = resolved.materialKey + '|' + JSON.stringify(resolved.params || {});
      if (!waterDomainMatCache.has(cacheKey)) {
        waterDomainMatCache.set(
          cacheKey,
          createV07WaterMaterialForProfile(THREE, sharedUniforms, waterUniforms, resolved)
        );
      }
      return waterDomainMatCache.get(cacheKey);
    }

    function getOrCreateFoliageCardMaterial(resolved, hasVcol) {
      const bladeTex = resolved.bladeMaskMode === 'wildflower_blade_32x32'
        ? wildflowerBladeTex
        : (resolved.bladeMaskMode === 'voxel_leaf_sprig' ? voxelLeafSprigTex : grassBladeTex);
      const ck = [
        resolved.materialKey,
        resolved.bladeMaskMode,
        resolved.alphaMode,
        resolved.alphaTest.toFixed(3),
        resolved.doubleSided ? '2' : '1',
        hasVcol ? 'vc1' : 'vc0',
      ].join('|');
      if (!foliageCardMatCache.has(ck)) {
        const baseFm = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: bladeTex,
          alphaTest: resolved.alphaMode === 'scissor' ? resolved.alphaTest : 0,
          transparent: resolved.transparent,
          depthWrite: resolved.depthWrite,
          vertexColors: Boolean(hasVcol),
          roughness: resolved.params?.roughness ?? 0.84,
          metalness: resolved.params?.metalness ?? 0.0,
          side: resolved.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
          envMapIntensity: currentFrame.environment.intensity,
        });
        // Preserve authored upward tuft normals on double-sided grass/foliage cards
        // (Three.js DoubleSide otherwise flips upward (0,+0.95,0) normals into the ground, turning backfaces black!)
        baseFm.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <normal_fragment_maps>',
            \`#include <normal_fragment_maps>
            #ifdef DOUBLE_SIDED
              normal = normalize( vNormal );
            #endif\`
          );
        };
        const fm = patchMaterialWithV06Pipeline(baseFm, sharedUniforms, { envMapIntensity: currentFrame.environment.intensity, cacheSuffix: 'v07-folcard-scissor' });
        fm.userData.materialKey = resolved.materialKey;
        foliageCardMatCache.set(ck, fm);
      }
      return foliageCardMatCache.get(ck);
    }

    const gltfLoader = new GLTFLoader();
    const glbAssetCache = new Map();

    function patchVoxelAtlasMaterial(mat, gltfMatDef, extraTexMap) {
      if (!mat || mat.userData?.__v06VoxelPatched) return mat;
      if (!mat.userData) mat.userData = {};
      mat.userData.__v06VoxelPatched = true;
      mat.fog = false;
      mat.envMapIntensity = currentFrame.environment.intensity;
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
        mat.customProgramCacheKey = () => 'seed-v06-voxel-atlas';
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uUseMatAtlas = { value: matAtlasTex ? 1.0 : 0.0 };
          shader.uniforms.uIsRg8Ba = { value: isRg8Ba ? 1.0 : 0.0 };
          shader.uniforms.uMatAtlasTex = { value: matAtlasTex };
          shader.uniforms.uUseCovEmi = { value: covEmiTex ? 1.0 : 0.0 };
          shader.uniforms.uCovEmiTex = { value: covEmiTex };
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', \`#include <common>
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
                diffuseColor.rgb *= sampledDiffuseColor.rgb;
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
              v06BakedAo = voxBakedAo;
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
            \`);
        };
      }

      return patchMaterialWithV06Pipeline(mat, sharedUniforms, {
        envMapIntensity: currentFrame.environment.intensity,
        cacheSuffix: hasAlbedoAo && !isTranslucent ? 'v06-vox-csm' : 'v06-stdglb-csm',
      });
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

    async function loadCatalogGlb(url, preferredLod = 0) {
      const cacheKey = \`\${url}#LOD\${preferredLod}\`;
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
          patchVoxelAtlasMaterial(m, matDefsByName.get(m?.name) || null, extraTexByMatName.get(m?.name) || null);
          if (m?.transparent) anyTrans = true;
        }
        obj.castShadow = !anyTrans;
        obj.receiveShadow = true;
      });
      glbAssetCache.set(cacheKey, root);
      return root.clone(true);
    }

    // ========================================================================
    // 3. Binary Dump Geometry & Strict Zero-Skip GLB Scene Assembly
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

    function pickSurfaceMaterial(am, surf, hasVcol, manifest, stats) {
      const merged = {
        ...am,
        ...surf,
        name: surf.name || am.name,
        node_path: surf.node_path || am.node_path,
        category: surf.category || am.category,
        tag: surf.tag || am.tag,
        layer: surf.layer ?? am.layer,
        cast_shadow: surf.cast_shadow ?? am.cast_shadow ?? surf.mat?.cast_shadow,
        receive_shadow: surf.receive_shadow ?? am.receive_shadow ?? surf.mat?.receive_shadow,
        alpha_mode: surf.alpha_mode ?? am.alpha_mode ?? surf.mat?.alpha_mode,
        alpha_cutoff: surf.alpha_cutoff ?? am.alpha_cutoff ?? surf.mat?.alpha_cutoff,
        material_key: surf.material_key ?? am.material_key ?? surf.mat?.material_key,
        water_domain: surf.water_domain ?? am.water_domain ?? surf.mat?.water_domain,
        has_vcol: hasVcol,
        mat: surf.mat || am.mat || {},
      };
      const resolved = resolveProofMaterial(merged, manifest || {});
      if (stats) {
        if (!resolved.ok && resolved.error) {
          stats.materialErrors.push(resolved.error);
        }
        for (const w of (resolved.warnings || [])) {
          if (stats.materialWarnings.length < 200) stats.materialWarnings.push(w);
        }
      }
      if (!resolved.ok) {
        return {
          mat: getMissingMaterialErrorMat(),
          castShadow: false,
          receiveShadow: true,
          isWater: false,
          resolved,
        };
      }
      if (resolved.kind === 'terrain_v5') {
        return { mat: sharedTerrainV5Mat, castShadow: resolved.castShadow, receiveShadow: resolved.receiveShadow, isWater: false, resolved };
      }
      if (resolved.kind === 'horizon_v5') {
        return { mat: sharedHorizonV5Mat, castShadow: resolved.castShadow, receiveShadow: resolved.receiveShadow, isWater: false, resolved };
      }
      if (resolved.kind === 'waterfall') {
        if (stats) stats.waterMaterialKeys.add(resolved.materialKey);
        return { mat: sharedWaterfallMat, castShadow: resolved.castShadow, receiveShadow: resolved.receiveShadow, isWater: true, resolved };
      }
      if (resolved.kind === 'water') {
        if (stats) stats.waterMaterialKeys.add(resolved.materialKey);
        return { mat: getOrCreateWaterMaterial(resolved), castShadow: resolved.castShadow, receiveShadow: resolved.receiveShadow, isWater: true, resolved };
      }
      if (resolved.kind === 'cobble') {
        const isSt = resolved.domain === 'masonry_street';
        return { mat: isSt ? sharedCobbleStreetMat : sharedCobbleWallMat, castShadow: resolved.castShadow, receiveShadow: resolved.receiveShadow, isWater: false, resolved };
      }
      if (resolved.kind === 'foliage_card') {
        const fm = getOrCreateFoliageCardMaterial(resolved, hasVcol);
        return { mat: fm, castShadow: resolved.castShadow, receiveShadow: resolved.receiveShadow, isWater: false, resolved };
      }
      const p = resolved.params || {};
      const bc = p.color || [0.64, 0.62, 0.58, 1.0];
      const em = p.emission || [0, 0, 0];
      const hasEm = Boolean(p.hasEmission);
      const std = patchMaterialWithV06Pipeline(new THREE.MeshStandardMaterial({
        color: new THREE.Color(bc[0], bc[1], bc[2]),
        vertexColors: Boolean(p.useVertexColors && hasVcol),
        roughness: p.roughness ?? (hasEm ? 0.35 : 0.80),
        metalness: p.metalness ?? 0.04,
        emissive: hasEm ? new THREE.Color(em[0], em[1], em[2]) : new THREE.Color(0, 0, 0),
        emissiveIntensity: fileReplay ? 1.0 : (hasEm ? 1.5 : 0.0),
        transparent: resolved.transparent,
        depthWrite: resolved.depthWrite,
        alphaTest: resolved.alphaMode === 'scissor' ? resolved.alphaTest : 0,
        opacity: resolved.transparent ? (p.opacity ?? 0.68) : 1.0,
        side: resolved.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
        envMapIntensity: currentFrame.environment.intensity,
      }), sharedUniforms, { envMapIntensity: currentFrame.environment.intensity, cacheSuffix: 'v07-stdsurf-csm' });
      return { mat: std, castShadow: resolved.castShadow, receiveShadow: resolved.receiveShadow, isWater: false, resolved };
    }

    let worldState = null;
    let activeSnapKey = null;

    function disposeWorldState(ws) {
      if (!ws?.scene) return;
      for (const geo of (ws.ownedGeometries || [])) geo.dispose();
    }

    async function buildLiveWorld(worldCfg, snapKey) {
      if (worldState) {
        disposeWorldState(worldState);
        worldState = null;
      }

      const scene = new THREE.Scene();
      const envInfo = getAlignedEnvMap(currentFrame);
      scene.environment = envInfo.texture;
      scene.environmentIntensity = currentFrame.environment.intensity;
      scene.fog = null;

      const skyDome = createV06SkyDome(THREE, sharedUniforms);
      scene.add(skyDome);

      const csmRig = createV06CascadedShadowRig(THREE, scene, currentFrame);

      const dumpUrl = worldCfg.binaryUrl ?? (snapKey ? ('/dump.bin?snap=' + encodeURIComponent(snapKey)) : '/dump.bin');
      const resp = await fetch(dumpUrl);
      if (!resp.ok) throw new Error('Failed to fetch ' + dumpUrl + ': ' + resp.status);
      const binBuf = await resp.arrayBuffer();

      const materialManifest = worldCfg.materialManifest || {};
      const stats = {
        snapshotKey: snapKey || 'default',
        arrayMeshCount: 0,
        waterMeshCount: 0,
        waterMaterialKeys: new Set(),
        glbInstanceCount: 0,
        instancedGlbBatches: 0,
        instancedGlbInstances: 0,
        foliageCardBatches: 0,
        grassCardAlphaTestedCount: 0,
        grassCardCastShadowCount: 0,
        materialErrors: [],
        materialWarnings: [],
        skipped_glbs: 0,
        failedGlbs: [],
      };
      if (fileReplay) {
        const points = worldCfg.omniLights || [];
        for (const point of points) {
          const rgb = new THREE.Color().setRGB(...point.color, THREE.SRGBColorSpace);
          const light = new THREE.PointLight(rgb, point.negative ? -point.energy : point.energy, point.range, point.attenuation);
          light.name = point.nodePath || '';
          light.position.fromArray(point.pos);
          light.castShadow = Boolean(point.shadowEnabled);
          if (light.castShadow) light.shadow.camera.far = point.range;
          scene.add(light);
        }
        stats.snapshotPointLightCount = points.length;
      }
      const ownedGeometries = [];
      const opaqueMeshes = [];
      const waterMeshes = [];

      // A. Live Godot ArrayMeshes (Terrain, Horizon Rings 1-3, MountainCityPatch, Water, Waterfall, Rotor)
      for (const am of (worldCfg.arrayMeshes || [])) {
        const xform = threeMat4FromGodot12(am.xform);
        for (const surf of (am.surfaces || [])) {
          const geo = buildGeometryFromSurface(surf, binBuf);
          if (!geo) continue;
          ownedGeometries.push(geo);
          const hasVcol = Boolean(geo.attributes.color);
          const { mat, castShadow, receiveShadow, isWater, resolved } = pickSurfaceMaterial(am, surf, hasVcol, materialManifest, stats);
          const mesh = new THREE.Mesh(geo, mat);
          if (fileReplay) {
            mesh.matrixAutoUpdate = false;
            mesh.matrix.copy(xform);
          } else {
            mesh.applyMatrix4(xform);
          }
          mesh.castShadow = castShadow;
          mesh.receiveShadow = receiveShadow;
          if (castShadow && mat.alphaTest > 0 && mat.map) {
            mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
              depthPacking: THREE.RGBADepthPacking,
              map: mat.map,
              alphaTest: mat.alphaTest,
            });
          }
          mesh.userData.materialKey = resolved?.materialKey || 'unknown';
          mesh.userData.semanticClassId = classifyMeshSemanticId({
            category: am.category,
            tag: am.tag,
            name: am.name,
            shaderKind: surf.mat?.shaderKind || resolved?.kind,
            matId: surf.mat?.matId,
          });
          scene.add(mesh);
          if (isWater) {
            waterMeshes.push(mesh);
            stats.waterMeshCount += 1;
          } else {
            opaqueMeshes.push(mesh);
            stats.arrayMeshCount += 1;
          }
        }
      }

      // B. MultiMesh foliage cards (grass / wildflowers) — WP-070-F alpha-scissor + honest castShadow!
      for (const mm of (worldCfg.multiMeshes || [])) {
        if (!mm.xforms || mm.xforms.off < 0 || mm.count <= 0) continue;
        const xfArr = new Float32Array(binBuf, mm.xforms.off, mm.xforms.count);
        const colArr = (mm.cols && mm.cols.off >= 0 && mm.cols.count > 0) ? new Float32Array(binBuf, mm.cols.off, mm.cols.count) : null;
        for (const surf of (mm.surfaces || [])) {
          const geo = buildGeometryFromSurface(surf, binBuf);
          if (!geo) continue;
          ownedGeometries.push(geo);
          const hasVcol = Boolean(geo.attributes.color);
          const { mat, castShadow, receiveShadow, resolved } = pickSurfaceMaterial(mm, surf, hasVcol, materialManifest, stats);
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
          im.castShadow = castShadow;
          im.receiveShadow = receiveShadow;
          if (castShadow && mat.alphaTest > 0 && mat.map) {
            im.customDepthMaterial = new THREE.MeshDepthMaterial({
              depthPacking: THREE.RGBADepthPacking,
              map: mat.map,
              alphaTest: mat.alphaTest,
            });
          }
          if (resolved?.isFoliageCard) {
            if (resolved.alphaTest > 0) stats.grassCardAlphaTestedCount += 1;
            if (castShadow) stats.grassCardCastShadowCount += 1;
          }
          im.userData.materialKey = resolved?.materialKey || 'foliage_grass_card';
          im.userData.semanticClassId = SEMANTIC_CLASS_BY_KEY.foliage_grass.id;
          scene.add(im);
          opaqueMeshes.push(im);
          stats.foliageCardBatches += 1;
        }
      }

      // C. Real catalog .glb InstancedMesh Batches (respects batch cast_shadow / receive_shadow metadata; ZERO silent skip!)
      for (const batch of (worldCfg.instancedGlbBatches || [])) {
        if (!batch.xforms || batch.xforms.off < 0 || batch.count <= 0) continue;
        if (!batch.url) {
          stats.skipped_glbs += 1;
          stats.failedGlbs.push({ kind: 'instanced_glb_batch', asset_id: batch.asset_id, error: 'missing_url' });
          continue;
        }
        try {
          const protoRoot = await loadCatalogGlb(batch.url, batch.lod ?? 2);
          protoRoot.updateMatrixWorld(true);
          const xfArr = new Float32Array(binBuf, batch.xforms.off, batch.xforms.count);
          const subMeshes = [];
          protoRoot.traverse((obj) => {
            if (obj.isMesh && obj.geometry) {
              subMeshes.push({ geo: obj.geometry, mat: obj.material, localMat: obj.matrixWorld.clone() });
            }
          });
          if (subMeshes.length === 0) {
            throw new Error('GLB contained zero mesh primitives');
          }
          const semId = classifyMeshSemanticId({
            category: batch.category,
            asset_id: batch.asset_id,
            layer: batch.layer,
          });
          const batchCast = normalizeCastShadowFlag(batch.cast_shadow, true).value;
          const batchRecv = normalizeReceiveShadowFlag(batch.receive_shadow, true).value;
          const tintRef = batch.instance_custom?.colors_rgba_ref;
          const tints = fileReplay && tintRef && tintRef.off >= 0 && tintRef.count === batch.count * 4
            ? new Float32Array(binBuf, tintRef.off, tintRef.count)
            : null;
          for (const sm of subMeshes) {
            const im = new THREE.InstancedMesh(sm.geo, sm.mat, batch.count);
            const tmpM = new THREE.Matrix4();
            const tint = new THREE.Color();
            for (let i = 0; i < batch.count; i += 1) {
              tmpM.copy(threeMat4FromGodot12(xfArr, i * 12)).multiply(sm.localMat);
              im.setMatrixAt(i, tmpM);
              if (tints) im.setColorAt(i, tint.fromArray(tints, i * 4));
            }
            im.instanceMatrix.needsUpdate = true;
            if (im.instanceColor) im.instanceColor.needsUpdate = true;
            im.castShadow = batchCast;
            im.receiveShadow = batchRecv;
            im.userData.semanticClassId = semId;
            scene.add(im);
            opaqueMeshes.push(im);
          }
          stats.instancedGlbBatches += 1;
          stats.instancedGlbInstances += batch.count;
        } catch (err) {
          stats.skipped_glbs += 1;
          stats.failedGlbs.push({ kind: 'instanced_glb_batch', asset_id: batch.asset_id, url: batch.url, error: String(err?.message || err) });
        }
      }

      // D. Real Hydrated .glb Assets (Buildings, Landmarks L01..L20, Vessels, NPCs, Props — ZERO silent skip!)
      for (const asset of (worldCfg.glbInstances || [])) {
        if (!asset.url) {
          stats.skipped_glbs += 1;
          stats.failedGlbs.push({ kind: 'hydrated_glb', asset_id: asset.asset_id, error: 'missing_url' });
          continue;
        }
        try {
          const obj = await loadCatalogGlb(asset.url, asset.lod ?? 0);
          const m4 = new THREE.Matrix4().fromArray(asset.mat4);
          if (fileReplay) {
            obj.updateMatrix();
            obj.matrix.premultiply(m4);
            obj.matrixAutoUpdate = false;
          } else {
            obj.applyMatrix4(m4);
          }
          const semId = classifyMeshSemanticId({
            category: asset.category,
            asset_id: asset.asset_id,
            name: asset.node_path,
          });
          const hasExplicitCast = asset.cast_shadow !== undefined && asset.cast_shadow !== null;
          const explicitCast = normalizeCastShadowFlag(asset.cast_shadow, true).value;
          const hasExplicitRecv = asset.receive_shadow !== undefined && asset.receive_shadow !== null;
          const explicitRecv = normalizeReceiveShadowFlag(asset.receive_shadow, true).value;
          obj.traverse((n) => {
            if (n.isMesh) {
              if (hasExplicitCast) n.castShadow = explicitCast;
              if (hasExplicitRecv) n.receiveShadow = explicitRecv;
              n.userData.semanticClassId = semId;
              opaqueMeshes.push(n);
            }
          });
          scene.add(obj);
          stats.glbInstanceCount += 1;
        } catch (err) {
          stats.skipped_glbs += 1;
          stats.failedGlbs.push({ kind: 'hydrated_glb', asset_id: asset.asset_id, url: asset.url, error: String(err?.message || err) });
        }
      }

      // STRICT FAIL-LOUD CONTRACT: Never silently skip any failed GLB!
      if (stats.failedGlbs.length > 0) {
        const summary = stats.failedGlbs.slice(0, 6).map((f) => f.kind + ':' + f.asset_id + ' -> ' + f.error).join(' | ');
        throw new Error('[WP-060-B] Strict WebGL2 GLB load failure (' + stats.failedGlbs.length + ' failed, silent skip forbidden): ' + summary);
      }

      const serializedStats = {
        ...stats,
        waterMaterialKeys: [...stats.waterMaterialKeys].sort(),
      };
      activeSnapKey = snapKey || 'default';
      worldState = { scene, skyDome, csmRig, opaqueMeshes, waterMeshes, ownedGeometries, stats: serializedStats };
      return serializedStats;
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
      host.classList.remove('is-hidden');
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
        + '</div><footer class="fp-title-footer"><span class="fp-title-hex">' + menuBladeIconSvg('load') + '</span><span>已登记 3 名角色</span><span class="fp-title-footer__diamond"></span><span>2 个世界</span><span class="fp-title-footer__rule"></span><span class="fp-title-footer__ver fp-tabular">' + esc(cfg.versionStr || 'v0.6.0') + '</span></footer></div></section>';
    }

    function renderExploreHud(hud) {
      const host = document.getElementById('freeport-hud');
      host.classList.remove('is-hidden');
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
              + '<div class="fp-party-card__meta"><div class="fp-party-card__row"><span class="fp-party-card__name">' + esc(m.name_zh) + '</span><span class="fp-party-card__lv fp-tabular">Lv.' + m.level + '</span></div>'
              + '<div class="fp-bar"><span class="fp-bar__fill fp-bar__fill--hp" style="width:' + (m.hp / m.max_hp * 100).toFixed(1) + '%"></span></div>'
              + '<div class="fp-bar"><span class="fp-bar__fill fp-bar__fill--mp" style="width:' + (m.mp / m.max_mp * 100).toFixed(1) + '%"></span></div></div></div>'
            )).join('') + '</div>'
        +   '<div class="fp-guild-pill" data-hud-island="guild_pill">' + atlasSpriteHtml('guild_f', 18) + '<span>行会 F</span><span class="fp-guild-pill__sep"></span><span class="fp-tabular">740/1000</span></div>'
        + '</aside>'
        + '<aside class="fp-tr-cluster">'
        +   '<div class="fp-utility-bar" data-hud-island="utility_bar">'
        +     '<span class="fp-util-btn">' + toolbarSvg('bag') + '<span class="fp-util-btn__key">B</span></span>'
        +     '<span class="fp-util-btn">' + toolbarSvg('wardrobe') + '<span class="fp-util-btn__key">C</span></span>'
        +     '<span class="fp-util-btn">' + toolbarSvg('trophy') + '<span class="fp-util-btn__key">G</span></span>'
        +     '<span class="fp-util-btn">' + toolbarSvg('journal') + '<span class="fp-util-btn__key">J</span></span>'
        +     '<span class="fp-util-btn">' + toolbarSvg('key') + '<span class="fp-util-btn__key">K</span></span>'
        +   '</div>'
        +   '<div class="fp-minimap-block" data-hud-island="minimap">'
        +     '<div class="fp-minimap-ring">' + circularParchmentMinimapSvg(hud.minimap, heading) + '<div class="fp-compass-overlay">' + compassDialSvg(heading) + '</div></div>'
        +     '<div class="fp-minimap-caption"><div class="fp-minimap-district">' + esc(hud.districtZh || '水磨坊峡谷') + '</div><div class="fp-minimap-coords fp-tabular">' + esc(hud.coordsZh || '309, 464 [M]') + '</div></div>'
        +     '<div class="fp-season-strip">' + atlasSpriteHtml('seasons', 15) + '<span>初春第 7 日</span><span class="fp-season-dot"></span><span>晴朗</span></div>'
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

    function renderOtsDialogueAndJournalUi() {
      const host = document.getElementById('freeport-hud');
      host.classList.remove('is-hidden');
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

    function clearHud() {
      const host = document.getElementById('freeport-hud');
      host.innerHTML = '';
      host.classList.add('is-hidden');
    }

    function auditHud() {
      const host = document.getElementById('freeport-hud');
      if (host.classList.contains('is-hidden') || !host.innerHTML.trim()) {
        return { hidden: true, overflowCount: 0, overflows: [], blurViolations: 0, overlaps: 0, debugHits: [], loadedImgs: 0, totalImgs: 0, atlasSprites: 0 };
      }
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
      return { hidden: false, overflowCount: overflows.length, overflows: overflows.slice(0, 6), blurViolations, overlaps, debugHits, loadedImgs, totalImgs, atlasSprites: host.querySelectorAll('.fp-atlas-sprite').length };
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

    // ========================================================================
    // 5. Core 6-Pass Rendering Engine (Beauty + Albedo + Normals + Depth + Semantic + Shadow/AO)
    // ========================================================================
    let activeShotCamera = null;
    let activeShotFrame = null;

    function setGroupVisible(list, vis) {
      for (let i = 0; i < list.length; i += 1) list[i].visible = vis;
    }

    function renderMirroredWaterReflection(cam, frame) {
      const { scene, skyDome, opaqueMeshes, waterMeshes } = worldState;
      const waterY = frame.water.planarWaterY ?? 0.0;
      if (!frame.water.planarReflectionEnabled || waterMeshes.length === 0) {
        waterUniforms.uPlanarReflValid.value = 0.0;
        return;
      }

      // Only pay for the offscreen planar reflection render when a sea-level water mesh intersects the view frustum
      const frustum = new THREE.Frustum().setFromProjectionMatrix(
        new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
      );
      let seaWaterVisible = false;
      for (const wm of waterMeshes) {
        if (!wm.geometry) continue;
        if (wm.material?.userData?.planarReflectionEnabled === false) continue;
        if (!wm.geometry.boundingBox) wm.geometry.computeBoundingBox();
        const bb = wm.geometry.boundingBox.clone().applyMatrix4(wm.matrixWorld);
        if (Math.abs((bb.min.y + bb.max.y) * 0.5 - waterY) < 2.5 && frustum.intersectsBox(bb)) {
          seaWaterVisible = true;
          break;
        }
      }
      if (!seaWaterVisible) {
        waterUniforms.uPlanarReflValid.value = 0.0;
        return;
      }

      const reflCam = cam.clone();
      reflCam.position.set(cam.position.x, 2.0 * waterY - cam.position.y, cam.position.z);
      const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
      const reflTarget = reflCam.position.clone().add(new THREE.Vector3(lookDir.x, -lookDir.y, lookDir.z).multiplyScalar(100.0));
      reflCam.up.set(0, 1, 0);
      reflCam.lookAt(reflTarget);
      reflCam.updateMatrixWorld(true);
      reflCam.updateProjectionMatrix();

      waterUniforms.uPlanarReflMatrix.value.multiplyMatrices(reflCam.projectionMatrix, reflCam.matrixWorldInverse);
      waterUniforms.uPlanarReflValid.value = 1.0;
      waterUniforms.uPlanarWaterY.value = waterY;

      const prevSkyPos = skyDome.position.clone();
      skyDome.position.copy(reflCam.position);
      sharedUniforms.uV06ClipBelowY.value = waterY - 0.14;
      sharedUniforms.uV06DiagMode.value = 0.0;
      setGroupVisible(waterMeshes, false);
      setGroupVisible(opaqueMeshes, true);
      skyDome.visible = true;

      renderer.setRenderTarget(postPipeline.waterReflTarget);
      renderer.clear(true, true, true);
      renderer.render(scene, reflCam);

      sharedUniforms.uV06ClipBelowY.value = -1e6;
      skyDome.position.copy(prevSkyPos);
    }

    function syncWaterShadowUniforms(csmRig, frame, W, H, cam) {
      waterUniforms.uResolution.value.set(W, H);
      waterUniforms.uCameraNear.value = cam.near;
      waterUniforms.uCameraFar.value = cam.far;
      waterUniforms.tSceneColor.value = postPipeline.opaqueTarget.texture;
      waterUniforms.tSceneDepth.value = postPipeline.opaqueTarget.depthTexture;
      waterUniforms.tPlanarRefl.value = postPipeline.waterReflTarget.texture;
      waterUniforms.uSunColorLin.value.setRGB(...frame.sun.colorLinear);
      waterUniforms.uSunIntensity.value = frame.sun.intensity;
      waterUniforms.uWaterShadowBias.value.set(...frame.shadows.biases);
      waterUniforms.uWaterShadowMapSize.value = frame.shadows.mapSize;

      const l0 = csmRig.lights[0], l1 = csmRig.lights[1], l2 = csmRig.lights[2];
      if (l0?.shadow?.map && l1?.shadow?.map && l2?.shadow?.map) {
        waterUniforms.uWaterShadowMap0.value = l0.shadow.map.texture;
        waterUniforms.uWaterShadowMap1.value = l1.shadow.map.texture;
        waterUniforms.uWaterShadowMap2.value = l2.shadow.map.texture;
        waterUniforms.uWaterShadowMat0.value.copy(l0.shadow.matrix);
        waterUniforms.uWaterShadowMat1.value.copy(l1.shadow.matrix);
        waterUniforms.uWaterShadowMat2.value.copy(l2.shadow.matrix);
        waterUniforms.uWaterShadowsReady.value = 1.0;
      } else {
        waterUniforms.uWaterShadowsReady.value = 0.0;
      }
    }

    function renderSemanticIdsToTarget(cam, target) {
      const { scene, skyDome, opaqueMeshes, waterMeshes } = worldState;
      const saved = [];
      try {
        setGroupVisible(opaqueMeshes, true);
        setGroupVisible(waterMeshes, true);
        skyDome.visible = false;
        scene.traverse((obj) => {
          if (!obj.isMesh || obj.userData.isSkyDome) return;
          const clsId = obj.userData.semanticClassId ?? SEMANTIC_CLASS_BY_KEY.prop.id;
          const origMat = obj.material;
          saved.push([obj, origMat]);
          obj.material = getSemanticMaterialForObject(clsId, origMat);
        });
        const skySem = SEMANTIC_CLASS_BY_KEY.sky;
        renderer.setRenderTarget(target);
        renderer.setClearColor(new THREE.Color().setRGB(skySem.rgb[0] / 255, skySem.rgb[1] / 255, skySem.rgb[2] / 255, THREE.LinearSRGBColorSpace), 1);
        renderer.clear(true, true, true);
        renderer.render(scene, cam);
      } finally {
        for (const [obj, origMat] of saved) obj.material = origMat;
        renderer.setClearColor(0x000000, 1);
        skyDome.visible = true;
      }
    }

    function renderAlbedoToTarget(cam, target) {
      const { scene, skyDome, opaqueMeshes, waterMeshes } = worldState;
      sharedUniforms.uV06DiagMode.value = DIAGNOSTIC_MODE_INDEX.albedo;
      setGroupVisible(opaqueMeshes, true);
      skyDome.visible = true;
      setGroupVisible(waterMeshes, false);
      renderer.setRenderTarget(target);
      renderer.clear(true, true, true);
      renderer.render(scene, cam);
      if (waterMeshes.length > 0) {
        setGroupVisible(opaqueMeshes, false);
        skyDome.visible = false;
        setGroupVisible(waterMeshes, true);
        renderer.render(scene, cam);
        setGroupVisible(opaqueMeshes, true);
        skyDome.visible = true;
      }
      sharedUniforms.uV06DiagMode.value = 0.0;
    }

    function renderDiagnosticChannel(channel) {
      if (!activeShotCamera || !activeShotFrame || !worldState) {
        throw new Error('No active 3D shot prepared for diagnostic channel: ' + channel);
      }
      const { scene, skyDome, opaqueMeshes, waterMeshes } = worldState;
      const cam = activeShotCamera;
      const frame = activeShotFrame;

      if (channel === 'beauty') {
        sharedUniforms.uV06DiagMode.value = 0.0;
        postPipeline.renderTonemapToScreen(frame);
        return;
      }
      if (channel === 'depth') {
        postPipeline.renderDepthDiagnosticToScreen(cam);
        return;
      }
      if (channel === 'shadow_ao') {
        postPipeline.renderShadowAoDiagnosticToScreen();
        return;
      }
      if (channel === 'albedo' || channel === 'normals') {
        // Render into offscreen LinearSRGB WebGLRenderTarget so ZERO shaders recompile, then blit to canvas!
        sharedUniforms.uV06DiagMode.value = DIAGNOSTIC_MODE_INDEX[channel];
        setGroupVisible(opaqueMeshes, true);
        skyDome.visible = true;
        setGroupVisible(waterMeshes, false);
        renderer.setRenderTarget(postPipeline.diagColorTarget);
        renderer.clear(true, true, true);
        renderer.render(scene, cam);
        if (waterMeshes.length > 0) {
          setGroupVisible(opaqueMeshes, false);
          skyDome.visible = false;
          setGroupVisible(waterMeshes, true);
          renderer.render(scene, cam);
          setGroupVisible(opaqueMeshes, true);
          skyDome.visible = true;
        }
        sharedUniforms.uV06DiagMode.value = 0.0;
        postPipeline.blitTextureToScreen(postPipeline.diagColorTarget.texture);
        return;
      }
      if (channel === 'semantic_ids') {
        renderSemanticIdsToTarget(cam, postPipeline.diagColorTarget);
        postPipeline.blitTextureToScreen(postPipeline.diagColorTarget.texture);
        return;
      }
      throw new Error('Unknown diagnostic channel: ' + channel);
    }

    let uiPreloaded = false;

    window.__v05InitWorld = async function(worldCfg, snapKey = 'default') {
      if (!fileReplay && !uiPreloaded) {
        await preloadUi();
        uiPreloaded = true;
      }
      if (activeSnapKey === snapKey && worldState) {
        return worldState.stats;
      }
      return await buildLiveWorld(worldCfg, snapKey);
    };

    window.__v05GetProvenance = function() {
      return glProvenance;
    };

    window.__v05RenderDiagnostic = async function(channel) {
      clearHud();
      renderDiagnosticChannel(channel);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { ok: true, channel };
    };

    window.__v05RenderShot = async function(shot) {
      const W = shot.width || 1920;
      const H = shot.height || 1080;
      renderer.setPixelRatio(1);
      renderer.setSize(W, H, false);
      postPipeline.resize(W, H);

      if (shot.mode === 'title') {
        activeShotCamera = null;
        activeShotFrame = null;
        renderer.setRenderTarget(null);
        renderer.clear(true, true, true);
        if (shot.noHud) clearHud();
        else renderTitleUi(shot.titleCfg || { versionStr: 'v0.6.0', activeBlade: 0 });
        const imgs = [...document.querySelectorAll('#freeport-hud img')];
        await Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((r) => { im.onload = r; im.onerror = r; })));
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return {
          ok: true,
          id: shot.id,
          mode: shot.mode,
          width: W,
          height: H,
          backend: PROOF_BACKEND_LABEL,
          gl_renderer: glProvenance.gl_renderer,
          skipped_glbs: worldState?.stats?.skipped_glbs ?? 0,
          hudAudit: auditHud(),
        };
      }

      const { scene, skyDome, csmRig, opaqueMeshes, waterMeshes } = worldState;
      const lightingMode = shot.lightingMode || 'diagnostic';
      const snapCtx = shot.snapshotContext || {
        effective_lighting: shot.effectiveLighting || null,
        lighting_frame: shot.snapshotLighting || null,
        aerial_uniforms: shot.snapshotAerial || null,
        sun_dir: shot.snapshotSunDir || null,
        unsupported_features: shot.unsupportedFeatures || null,
        unsupported_effects: shot.unsupportedEffects || null,
      };
      const frame = resolveProofLighting(snapCtx, lightingMode, {
        camPos: shot.camPos,
        camTarget: shot.camTarget,
        aerialBeta0: lightingMode === 'art_preview' ? shot.aerialBeta0 : undefined,
        aerialNearStartM: lightingMode === 'art_preview' ? shot.aerialNearStart : undefined,
        aerialScaleHeightM: lightingMode === 'art_preview' ? shot.aerialScaleHeight : undefined,
        exposure: lightingMode === 'art_preview' ? shot.exposure : undefined,
        honorSnapshotSun: Boolean(shot.honorSnapshotSun),
      });
      currentFrame = frame;
      syncSharedUniformsFromFrame(sharedUniforms, frame);

      // Ensure PMREM envMap sun is 100% IDENTICAL (<= 0.01 deg) to active sunDir!
      const envInfo = getAlignedEnvMap(frame);
      scene.environment = envInfo.texture;
      scene.environmentIntensity = frame.environment.intensity;
      const sunEnvAngleDeg = vectorAngleDeg(frame.sun.dir, envInfo.envMapSunDir);

      const cam = new THREE.PerspectiveCamera(shot.fovDeg || 68, W / H, shot.near || 0.18, shot.far || 4800);
      if (shot.cameraMatrix) {
        cam.matrixAutoUpdate = false;
        cam.matrix.fromArray(shot.cameraMatrix);
        cam.position.setFromMatrixPosition(cam.matrix);
      } else {
        cam.position.fromArray(shot.camPos);
        cam.lookAt(...shot.camTarget);
      }
      cam.updateMatrixWorld(true);
      cam.updateProjectionMatrix();

      skyDome.position.copy(cam.position);
      const cascades = csmRig.update(cam, shot.camTarget, frame);

      // Pass 1: Opaque Linear HDR + Hardware DepthTexture + 3-Cascade 2048^2 Shadow Maps
      sharedUniforms.uV06DiagMode.value = 0.0;
      sharedUniforms.uV06ClipBelowY.value = -1e6;
      setGroupVisible(opaqueMeshes, true);
      skyDome.visible = true;
      setGroupVisible(waterMeshes, false);
      renderer.shadowMap.needsUpdate = true;
      renderer.setRenderTarget(postPipeline.opaqueTarget);
      renderer.clear(true, true, true);
      renderer.render(scene, cam);
      const sceneTris = renderer.info.render.triangles;
      const sceneCalls = renderer.info.render.calls;

      // Pass 2: Half-Res Projective Planar Coastal Reflection (reuses 3-cascade shadow maps!)
      renderMirroredWaterReflection(cam, frame);

      // Pass 3: Multi-Tap Screen-Space Depth AO + Bilateral Blur + AO Composite -> beautyHdrTarget
      postPipeline.renderDepthAoPasses(cam, frame);

      // Pass 4: Water & Waterfall Pass onto beautyHdrTarget (manual hardware depth test + domain optics + CSM shadows)
      syncWaterShadowUniforms(csmRig, frame, W, H, cam);
      if (waterMeshes.length > 0) {
        setGroupVisible(opaqueMeshes, false);
        skyDome.visible = false;
        setGroupVisible(waterMeshes, true);
        sharedUniforms.uV06DiagMode.value = 0.0;
        renderer.setRenderTarget(postPipeline.beautyHdrTarget);
        renderer.render(scene, cam);
        setGroupVisible(opaqueMeshes, true);
        skyDome.visible = true;
      }

      // Pass 5: Raw 3-Cascade Shadow + SunNdl + BakedAO AOV pass -> shadowDiagTarget
      sharedUniforms.uV06DiagMode.value = DIAGNOSTIC_MODE_INDEX.shadow_ao;
      setGroupVisible(opaqueMeshes, true);
      skyDome.visible = true;
      setGroupVisible(waterMeshes, false);
      renderer.setRenderTarget(postPipeline.shadowDiagTarget);
      renderer.clear(true, true, true);
      renderer.render(scene, cam);
      sharedUniforms.uV06DiagMode.value = 0.0;

      // Pass 5B: 320x180 Semantic ID & Albedo probe passes for same-material contrast & crushed-black telemetry
      renderSemanticIdsToTarget(cam, postPipeline.probeSemanticTarget);
      renderAlbedoToTarget(cam, postPipeline.probeAlbedoTarget);

      // Pass 6: Measure honest GPU pixel metrics (same-material contrast, crushed blacks, shadow_pixel_pct, luma histogram)
      const pixelMetrics = postPipeline.measureMetrics(frame, { hasSemanticProbe: true, hasAlbedoProbe: true });

      // Pass 7: Final AgX/ACES/Linear Tonemap + Linear-to-sRGB Output to screen canvas
      postPipeline.renderTonemapToScreen(frame);
      activeShotCamera = cam;
      activeShotFrame = frame;

      if (shot.noHud) {
        clearHud();
      } else if (shot.mode === 'ots_dialogue_journal') {
        renderOtsDialogueAndJournalUi(shot.dialogueCfg || {});
      } else {
        renderExploreHud(shot.hud || {});
      }

      const imgs = [...document.querySelectorAll('#freeport-hud img')];
      await Promise.all(imgs.map((im) => im.complete ? Promise.resolve() : new Promise((r) => { im.onload = r; im.onerror = r; })));
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      return {
        ok: true,
        id: shot.id,
        mode: shot.mode,
        width: W,
        height: H,
        backend: PROOF_BACKEND_LABEL,
        is_native_godot_forward_plus: false,
        forward_plus_equivalent: false,
        lighting_mode: frame.mode,
        is_art_preview: frame.isArtPreview,
        lighting_source: frame.lightingSource,
        lighting_preset_id: frame.id,
        sun_auto_rotated: frame.sunAutoRotated,
        gl_renderer: glProvenance.gl_renderer,
        gl_vendor: glProvenance.gl_vendor,
        tris: sceneTris,
        calls: sceneCalls,
        skipped_glbs: worldState.stats.skipped_glbs,
        water_material_keys: worldState.stats.waterMaterialKeys || [],
        grass_card_alpha_tested_count: worldState.stats.grassCardAlphaTestedCount ?? 0,
        grass_card_cast_shadow_count: worldState.stats.grassCardCastShadowCount ?? 0,
        material_errors: worldState.stats.materialErrors || [],
        material_warnings: worldState.stats.materialWarnings || [],
        lighting_warnings: frame.warnings || [],
        unsupported_features: frame.unsupportedFeatures || [],
        sun_dir: frame.sun.dir.map((v) => Number(v.toFixed(5))),
        env_map_sun_dir: envInfo.envMapSunDir.map((v) => Number(v.toFixed(5))),
        sun_env_angle_deg: Number(sunEnvAngleDeg.toFixed(5)),
        sun_cam_dot: Number((frame.sunCamDot ?? 0).toFixed(4)),
        sun_elevation_deg: Number(frame.sun.elevationDeg.toFixed(2)),
        sun_azimuth_deg: Number(frame.sun.azimuthDeg.toFixed(2)),
        sun_source: frame.sunSource,
        fill_light_enabled: Boolean(frame.fillLight.enabled),
        aerial_stage: frame.aerial.stage,
        tonemap_operator: frame.tonemap.operator,
        cascades: cascades.map((c) => ({
          index: c.index,
          zNear: Number(c.zNear.toFixed(2)),
          zFar: Number(c.zFar.toFixed(2)),
          halfExtent: Number(c.halfExtent.toFixed(2)),
          texelSizeM: Number(c.texelSizeM.toFixed(4)),
          mapSize: c.mapSize,
        })),
        ...pixelMetrics,
        hudAudit: auditHud(),
      };
    };

    window.__v05RestoreShotBeautyAndHud = async function(shot) {
      if (activeShotFrame) {
        postPipeline.renderTonemapToScreen(activeShotFrame);
      }
      if (shot.noHud) clearHud();
      else if (shot.mode === 'ots_dialogue_journal') renderOtsDialogueAndJournalUi(shot.dialogueCfg || {});
      else if (shot.mode !== 'title') renderExploreHud(shot.hud || {});
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { ok: true };
    };

    window.__v05Ready = true;
  </script>
</body>
</html>`;
}

// ============================================================================
// 4. Local HTTP Server (Multi-Snapshot + v06-proof-lighting.mjs + GLB Registry)
// ============================================================================

function startLocalV05Server({ threeRoot, dumpBinMap, glbRegistry }) {
  const html = buildV05Webgl2Html();
  const lightingModulePath = path.join(__dirname, 'v06-proof-lighting.mjs');
  const materialsModulePath = path.join(__dirname, 'v07-proof-materials.mjs');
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
        } else if (p === '/v06-proof-lighting.mjs') sendFile(lightingModulePath, 'application/javascript; charset=utf-8');
        else if (p === '/v07-proof-materials.mjs') sendFile(materialsModulePath, 'application/javascript; charset=utf-8');
        else if (p === '/tokens.css') sendFile(tokensCssPath, 'text/css; charset=utf-8');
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
        } else if (p === '/dump.bin') {
          const snapKey = reqUrl.searchParams.get('snap') || 'default';
          const binPath = dumpBinMap.get(snapKey) || dumpBinMap.values().next().value;
          sendFile(binPath, 'application/octet-stream');
        } else if (p === '/glb') {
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

// ============================================================================
// 5. Proof Shot Definitions (Canonical Golden-Hour Parity Across All Hero Views)
// ============================================================================

export function buildSixV05ProofShots(outDir, width, height, opts = {}) {
  const noHud = Boolean(opts.noHud);
  const diagnostics = Boolean(opts.diagnostics);
  const honorSnapshotSun = Boolean(opts.honorSnapshotSun);
  const lightingMode = opts.lightingMode || 'diagnostic';

  const mkExploreShot = ({
    id,
    cameraId,
    file,
    camPos,
    camTarget,
    fovDeg,
    far,
    aerialBeta0,
    aerialNearStart,
    districtZh,
    locationPinZh,
    coordsZh,
    blips,
  }) => ({
    id,
    cameraId,
    outPath: path.join(outDir, file),
    mode: 'explore',
    lightingMode,
    noHud,
    diagnostics,
    honorSnapshotSun,
    width,
    height,
    camPos,
    camTarget,
    fovDeg: fovDeg ?? 68,
    near: 0.18,
    far: far ?? 4800,
    aerialBeta0: lightingMode === 'art_preview' ? (aerialBeta0 ?? GOLDEN_HOUR_LIGHTING_PRESET.aerial.beta0) : undefined,
    aerialNearStart: lightingMode === 'art_preview' ? (aerialNearStart ?? GOLDEN_HOUR_LIGHTING_PRESET.aerial.nearStartM) : undefined,
    exposure: lightingMode === 'art_preview' ? GOLDEN_HOUR_LIGHTING_PRESET.tonemap.exposure : undefined,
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
      cameraId: 'title',
      outPath: path.join(outDir, 'seed_v050_01_freeport_title.png'),
      mode: 'title',
      noHud,
      diagnostics: false,
      width,
      height,
      titleCfg: { versionStr: 'v0.6.0', activeBlade: 0 },
    },
    mkExploreShot({
      id: '02_hydromill_hillside_h1',
      cameraId: 'H1',
      file: 'seed_v050_02_hydromill_hillside_h1.png',
      camPos: [-308.5, 36.8, -463.5],
      camTarget: [-301.5, 40.6, -508.0],
      fovDeg: 72,
      aerialBeta0: 0.00026,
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
      cameraId: 'H2',
      file: 'seed_v050_03_south_bluff_arch_h2.png',
      camPos: [-309.5, 32.0, -424.0],
      camTarget: [-234.0, 10.5, -298.0],
      fovDeg: 74,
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
      cameraId: 'H3',
      file: 'seed_v050_04_guild_corner_citadel_h3.png',
      camPos: [-150.0, 62.0, -595.0],
      camTarget: [250.0, 152.0, -1145.0],
      fovDeg: 64,
      far: 4800,
      aerialBeta0: 0.00026,
      aerialNearStart: 205,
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
      cameraId: 'Market',
      file: 'seed_v050_05_market_climbing_stairs.png',
      camPos: [-204.0, 43.0, -456.0],
      camTarget: [-234.0, 50.5, -558.0],
      fovDeg: 68,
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
      cameraId: 'H3',
      outPath: path.join(outDir, 'seed_v050_06_ots_dialogue_journal.png'),
      mode: 'ots_dialogue_journal',
      lightingMode,
      noHud,
      diagnostics: false,
      honorSnapshotSun,
      width,
      height,
      camPos: [-150.0, 62.0, -595.0],
      camTarget: [250.0, 152.0, -1145.0],
      fovDeg: 64,
      near: 0.18,
      far: 4800,
      aerialBeta0: lightingMode === 'art_preview' ? 0.00026 : undefined,
      aerialNearStart: lightingMode === 'art_preview' ? 205 : undefined,
      exposure: lightingMode === 'art_preview' ? GOLDEN_HOUR_LIGHTING_PRESET.tonemap.exposure : undefined,
    },
  ];
}

function applySnapshotCameraMetadata(shot, dump) {
  const cam = dump?.camera || dump?.camera_pose || null;
  if (!cam) return shot;
  const pos = cam.pos || cam.position || null;
  const lookAt = cam.look_at || cam.target || cam.lookAt || null;
  const updated = { ...shot };
  if (Array.isArray(pos) && pos.length === 3) updated.camPos = pos.map(Number);
  if (Array.isArray(lookAt) && lookAt.length === 3) updated.camTarget = lookAt.map(Number);
  if (Number.isFinite(cam.fov_deg ?? cam.fovDeg)) updated.fovDeg = Number(cam.fov_deg ?? cam.fovDeg);
  if (Number.isFinite(cam.near_m ?? cam.near)) updated.near = Number(cam.near_m ?? cam.near);
  if (Number.isFinite(cam.far_m ?? cam.far)) updated.far = Number(cam.far_m ?? cam.far);
  if (updated.hud && updated.camPos && updated.camTarget) {
    updated.hud = {
      ...updated.hud,
      headingDeg: makeHeadingDeg(updated.camPos, updated.camTarget),
    };
  }
  return updated;
}

// ============================================================================
// 6. Main Orchestration (Per-Camera Dispatch + 6-Pass Export + proof_metrics.json)
// ============================================================================

async function main() {
  const args = parseCliArgs(process.argv);
  const snapshotPlan = resolveSnapshotPlan(args.snapshotDir);

  const pw = resolvePlaywrightRuntime();
  if (!pw.available) throw new Error(`Playwright unavailable: ${pw.reason}`);
  const roots = resolveRepoRoots();
  const threeRoot = resolveThreeRoot(roots);
  if (!threeRoot) throw new Error('Three.js not found in node_modules/three');

  let shots = buildSixV05ProofShots(args.outDir, args.width, args.height, {
    noHud: args.noHud,
    diagnostics: args.diagnostics,
    honorSnapshotSun: args.honorSnapshotSun,
    lightingMode: args.lightingMode,
  });

  if (args.onlyShots) {
    shots = shots.filter((s) => args.onlyShots.has(s.id) || args.onlyShots.has(s.cameraId));
  } else if (args.noHud) {
    // In pure-scene --no-hud mode, skip 2D title and dialogue overlay frames by default
    shots = shots.filter((s) => s.mode === 'explore');
  }

  fs.mkdirSync(args.outDir, { recursive: true });
  const diagDir = path.join(args.outDir, 'diagnostics');
  if (args.diagnostics) fs.mkdirSync(diagDir, { recursive: true });

  // Resolve and strictly validate GLBs for every snapshot pack referenced by our shots
  const glbIndex = new Map();
  const glbRegistry = [];
  const dumpBinMap = new Map();
  const worldConfigsBySnapKey = {};

  const resolveEntryForShot = (shot) => {
    if (snapshotPlan.mode === 'single_snapshot') return snapshotPlan.defaultEntry;
    const byKey = snapshotPlan.byCameraKey;
    return byKey.get(shot.id.toLowerCase())
      || byKey.get(String(shot.cameraId || '').toLowerCase())
      || byKey.get(canonicalizeCameraKey(shot.id))
      || byKey.get(canonicalizeCameraKey(shot.cameraId))
      || snapshotPlan.defaultEntry;
  };

  const preparedShots = [];
  for (const shot of shots) {
    if (shot.mode === 'title') {
      preparedShots.push({ ...shot, snapshotKey: null, snapshotDir: null, diagOutputs: null });
      continue;
    }
    const entry = resolveEntryForShot(shot);
    const snapKey = entry.key;
    let loaded = worldConfigsBySnapKey[snapKey];
    if (!loaded) {
      const dump = JSON.parse(fs.readFileSync(entry.jsonPath, 'utf8'));
      let siblingUnsupportedEffects = null;
      let siblingUnsupportedFeatures = null;
      const siblingSnapPath = path.join(entry.dir, 'snapshot.json');
      if (!dump.unsupported_features && !dump.unsupported_effects && fs.existsSync(siblingSnapPath)) {
        try {
          const sib = JSON.parse(fs.readFileSync(siblingSnapPath, 'utf8'));
          siblingUnsupportedFeatures = sib.unsupported_features || null;
          siblingUnsupportedEffects = sib.unsupported_effects || null;
        } catch (_err) {
          // Non-fatal
        }
      }
      const dumpWithUnsupported = {
        ...dump,
        unsupported_features: dump.unsupported_features || siblingUnsupportedFeatures || undefined,
        unsupported_effects: dump.unsupported_effects || siblingUnsupportedEffects || undefined,
      };
      const bindings = collectSnapshotGlbBindings(dump, roots, glbIndex, glbRegistry);
      const fidelityWarnings = collectFidelityWarnings(dumpWithUnsupported, {
        mode: args.lightingMode,
        manifest: dump.material_manifest || { schema: dump.schema },
      });
      const unsupportedFeatures = extractUnsupportedFeatures(dumpWithUnsupported);
      const materialErrors = fidelityWarnings.filter((w) => w.category === 'material' && w.severity === 'error');
      if (args.strictMaterials && materialErrors.length > 0) {
        throw new Error(
          `[WP-070-F] Strict material contract violation in ${snapKey}: ${materialErrors.map((e) => e.message).join(' | ')}`
        );
      }

      dumpBinMap.set(snapKey, entry.binPath);
      loaded = {
        snapKey,
        dir: entry.dir,
        fidelityWarnings,
        unsupportedFeatures,
        dumpMeta: {
          schema: dump.schema || 'unknown',
          camera: dump.camera || dump.camera_pose || null,
          effective_lighting: dump.effective_lighting || null,
          lighting_frame: dump.lighting_frame || dump.lighting || null,
          aerial_uniforms: dump.aerial_uniforms || null,
          sun_dir: dump.sun_dir || null,
          unsupported_features: dumpWithUnsupported.unsupported_features || null,
          unsupported_effects: dumpWithUnsupported.unsupported_effects || null,
        },
        worldCfg: {
          aerialUniforms: dump.aerial_uniforms || null,
          materialManifest: dump.material_manifest || { schema: dump.schema || 'unknown' },
          arrayMeshes: dump.array_meshes || [],
          multiMeshes: dump.multimeshes || [],
          glbInstances: bindings.glbInstances,
          instancedGlbBatches: bindings.instancedGlbBatches,
        },
      };
      worldConfigsBySnapKey[snapKey] = loaded;
    }

    const withCam = applySnapshotCameraMetadata(shot, loaded.dumpMeta);
    const diagOutputs = (args.diagnostics && withCam.mode === 'explore')
      ? Object.fromEntries(DIAGNOSTIC_MODES.map((ch) => [ch, path.join(diagDir, `${withCam.id}_${ch}.png`)]))
      : null;

    preparedShots.push({
      ...withCam,
      lightingMode: args.lightingMode,
      snapshotKey: snapKey,
      snapshotDir: loaded.dir,
      snapshotLighting: loaded.dumpMeta.lighting_frame,
      effectiveLighting: loaded.dumpMeta.effective_lighting,
      snapshotAerial: loaded.dumpMeta.aerial_uniforms,
      snapshotSunDir: loaded.dumpMeta.sun_dir,
      unsupportedFeatures: loaded.unsupportedFeatures,
      unsupportedEffects: loaded.dumpMeta.unsupported_effects,
      diagOutputs,
    });
  }

  // Group 3D shots by snapshotKey to avoid redundant binary reload while preserving per-camera fidelity
  const { server, baseUrl } = await startLocalV05Server({ threeRoot, dumpBinMap, glbRegistry });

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
world_stats_by_key = {}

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
    page.goto(cfg["base_url"], wait_until="domcontentloaded", timeout=60000)
    page.wait_for_function("() => window.__v05Ready === true", timeout=60000)

    provenance = page.evaluate("() => window.__v05GetProvenance()")
    loaded_key = None

    for shot in cfg["shots"]:
        skey = shot.get("snapshotKey")
        if skey and skey != loaded_key:
            wcfg = cfg["world_configs"][skey]
            wstats = page.evaluate("([wc, sk]) => window.__v05InitWorld(wc, sk)", [wcfg, skey])
            world_stats_by_key[skey] = wstats
            loaded_key = skey

        meta = page.evaluate("(s) => window.__v05RenderShot(s)", shot)
        page.screenshot(path=shot["outPath"], type="png", timeout=120000, animations="disabled")

        diag_paths = {}
        if shot.get("diagOutputs"):
            for ch, out_p in shot["diagOutputs"].items():
                page.evaluate("(c) => window.__v05RenderDiagnostic(c)", ch)
                page.screenshot(path=out_p, type="png", timeout=120000, animations="disabled")
                diag_paths[ch] = out_p
            page.evaluate("(s) => window.__v05RestoreShotBeautyAndHud(s)", shot)

        results.append({
            "id": shot["id"],
            "outPath": shot["outPath"],
            "snapshotKey": skey,
            "snapshotDir": shot.get("snapshotDir"),
            "diagOutputs": diag_paths,
            "meta": meta,
        })

    browser.close()

print(json.dumps({
    "ok": True,
    "provenance": provenance,
    "worldStatsByKey": world_stats_by_key,
    "results": results,
    "consoleErrors": console_errors,
}))
`;

  try {
    const t0 = performance.now();
    const worldConfigsPayload = Object.fromEntries(
      Object.entries(worldConfigsBySnapKey).map(([k, v]) => [k, v.worldCfg])
    );
    const stdinPayload = JSON.stringify({
      base_url: baseUrl,
      width: args.width,
      height: args.height,
      executable_path: pw.executablePath,
      is_headless_shell: pw.isHeadlessShell,
      world_configs: worldConfigsPayload,
      shots: preparedShots,
    });

    const stdout = await new Promise((resolve, reject) => {
      const child = spawn(pw.pythonBin, ['-c', pyRunner], { stdio: ['pipe', 'pipe', 'pipe'] });
      const outChunks = [];
      const errChunks = [];
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        reject(new Error('V06 WebGL2 proof render timed out after 600s'));
      }, 600000);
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
    const prov = parsed.provenance || { backend: PROOF_BACKEND_LABEL, gl_renderer: 'unknown' };

    let totalSkippedGlbs = 0;
    for (const st of Object.values(parsed.worldStatsByKey || {})) {
      totalSkippedGlbs += Number(st?.skipped_glbs || 0);
    }

    const shotMetrics = [];
    const aggregateUnsupportedByKey = new Map();
    const aggregateFidelityWarnings = [];
    for (const loadedSnap of Object.values(worldConfigsBySnapKey)) {
      for (const uf of (loadedSnap.unsupportedFeatures || [])) {
        if (uf?.feature && !aggregateUnsupportedByKey.has(uf.feature)) {
          aggregateUnsupportedByKey.set(uf.feature, uf);
        }
      }
      for (const fw of (loadedSnap.fidelityWarnings || [])) {
        aggregateFidelityWarnings.push({ snapshot_key: loadedSnap.snapKey, ...fw });
      }
    }

    for (const item of parsed.results) {
      const m = item.meta || {};
      const a = m.hudAudit || {};
      const snapLoaded = item.snapshotKey ? worldConfigsBySnapKey[item.snapshotKey] : null;
      const shotWarnings = snapLoaded?.fidelityWarnings || [];
      const shotUnsupported = snapLoaded?.unsupportedFeatures || m.unsupported_features || [];

      // Embed honest WebGL2 provenance metadata into every exported PNG
      stampPngFileProvenance(item.outPath, {
        backend: prov.backend,
        gl_renderer: prov.gl_renderer,
        channel: args.noHud ? 'beauty_no_hud' : 'beauty',
        lighting_mode: m.lighting_mode || args.lightingMode,
        lighting_preset: m.lighting_preset_id || (args.lightingMode === 'art_preview' ? GOLDEN_HOUR_LIGHTING_PRESET.id : 'diagnostic_snapshot_inherited'),
        fidelity_warning_count: shotWarnings.length,
      });
      for (const [ch, pth] of Object.entries(item.diagOutputs || {})) {
        stampPngFileProvenance(pth, {
          backend: prov.backend,
          gl_renderer: prov.gl_renderer,
          channel: ch,
          lighting_mode: m.lighting_mode || args.lightingMode,
          lighting_preset: m.lighting_preset_id || (args.lightingMode === 'art_preview' ? GOLDEN_HOUR_LIGHTING_PRESET.id : 'diagnostic_snapshot_inherited'),
          fidelity_warning_count: shotWarnings.length,
        });
      }

      shotMetrics.push({
        id: item.id,
        out_path: item.outPath,
        snapshot_key: item.snapshotKey,
        snapshot_dir: item.snapshotDir,
        backend: prov.backend,
        is_native_godot_forward_plus: false,
        forward_plus_equivalent: false,
        lighting_mode: m.lighting_mode || args.lightingMode,
        is_art_preview: Boolean(m.is_art_preview ?? (args.lightingMode === 'art_preview')),
        lighting_source: m.lighting_source ?? null,
        sun_auto_rotated: Boolean(m.sun_auto_rotated),
        gl_renderer: prov.gl_renderer,
        width: m.width,
        height: m.height,
        tris: m.tris ?? 0,
        calls: m.calls ?? 0,
        skipped_glbs: m.skipped_glbs ?? 0,
        water_material_keys: m.water_material_keys ?? [],
        grass_card_alpha_tested_count: m.grass_card_alpha_tested_count ?? 0,
        grass_card_cast_shadow_count: m.grass_card_cast_shadow_count ?? 0,
        material_errors: m.material_errors ?? [],
        material_warnings: m.material_warnings ?? [],
        unsupported_features: shotUnsupported,
        fidelity_warnings: shotWarnings,
        same_material_contrast: m.same_material_contrast ?? null,
        crushed_black_pixel_count: m.crushed_black_pixel_count ?? null,
        crushed_black_ratio: m.crushed_black_ratio ?? null,
        crushed_black_pct: m.crushed_black_pct ?? null,
        dead_black_linear_pct: m.dead_black_linear_pct ?? null,
        dead_black_display_pct: m.dead_black_display_pct ?? null,
        lit_to_shadow_ratio: m.lit_to_shadow_ratio ?? null,
        lit_to_shadow_display_ratio: m.lit_to_shadow_display_ratio ?? null,
        shadow_pixel_pct: m.shadow_pixel_pct ?? null,
        cast_shadow_pixel_pct: m.cast_shadow_pixel_pct ?? null,
        mean_ssao: m.mean_ssao ?? null,
        p5_luma: m.p5_luma ?? null,
        p50_luma: m.p50_luma ?? null,
        p95_luma: m.p95_luma ?? null,
        p5_linear_luma: m.p5_linear_luma ?? null,
        p50_linear_luma: m.p50_linear_luma ?? null,
        p95_linear_luma: m.p95_linear_luma ?? null,
        overexposed_pct: m.overexposed_pct ?? null,
        sun_dir: m.sun_dir ?? null,
        env_map_sun_dir: m.env_map_sun_dir ?? null,
        sun_env_angle_deg: m.sun_env_angle_deg ?? null,
        sun_cam_dot: m.sun_cam_dot ?? null,
        sun_elevation_deg: m.sun_elevation_deg ?? null,
        sun_azimuth_deg: m.sun_azimuth_deg ?? null,
        sun_source: m.sun_source ?? null,
        fill_light_enabled: m.fill_light_enabled ?? false,
        aerial_stage: m.aerial_stage ?? GOLDEN_HOUR_LIGHTING_PRESET.aerial.stage,
        tonemap_operator: m.tonemap_operator ?? 'AgX',
        cascades: m.cascades ?? null,
        diagnostics: Object.keys(item.diagOutputs || {}).length > 0 ? item.diagOutputs : null,
        hud_audit: a,
      });

      console.log(
        `[V07-PROOF] ${path.basename(item.outPath)} [${prov.backend} | mode=${m.lighting_mode || args.lightingMode} | ${prov.gl_renderer}] ${m.width}x${m.height}`
        + ` tris=${m.tris ?? 0} calls=${m.calls ?? 0}`
        + (m.crushed_black_pct != null
          ? ` crushedBlk=${m.crushed_black_pct}% sameMatLitShd=${m.same_material_contrast?.weighted_lit_to_shadow_linear_ratio ?? 'n/a'} shdPct=${m.shadow_pixel_pct}% sunAutoRot=${Boolean(m.sun_auto_rotated)} grassCastShd=${m.grass_card_cast_shadow_count ?? 0}`
          : '')
        + ` matErrs=${(m.material_errors || []).length} warnings=${shotWarnings.length} skippedGlbs=${m.skipped_glbs ?? 0}`
      );

      if ((a.debugHits || []).length > 0) {
        throw new Error(`Debug copy violation in ${item.outPath}: ${a.debugHits.join(', ')}`);
      }
      if ((a.blurViolations || 0) > 0) {
        throw new Error(`Blur violation in ${item.outPath}`);
      }
    }

    const metricsOutPath = args.metricsOut || path.join(args.outDir, 'proof_metrics.json');
    const metricsPayload = {
      schema: 'seed_v07_webgl2_diagnostic_proof_metrics_v1',
      generated_at_utc: new Date().toISOString(),
      elapsed_ms: elapsedMs,
      backend: prov.backend,
      is_native_godot_forward_plus: false,
      forward_plus_equivalent: false,
      lighting_mode: args.lightingMode,
      is_art_preview: args.lightingMode === 'art_preview',
      gl_renderer: prov.gl_renderer,
      gl_vendor: prov.gl_vendor || 'unknown',
      gl_version: prov.gl_version || 'unknown',
      snapshot_mode: snapshotPlan.mode,
      snapshot_root: snapshotPlan.rootDir,
      no_hud: args.noHud,
      diagnostics_enabled: args.diagnostics,
      diagnostic_channels: args.diagnostics ? [...DIAGNOSTIC_MODES] : [],
      skipped_glbs: totalSkippedGlbs,
      unsupported_features: [...aggregateUnsupportedByKey.values()],
      fidelity_warnings: aggregateFidelityWarnings,
      lighting_preset: args.lightingMode === 'art_preview'
        ? {
          id: GOLDEN_HOUR_LIGHTING_PRESET.id,
          sun_elevation_deg: GOLDEN_HOUR_LIGHTING_PRESET.sun.elevationDeg,
          sun_azimuth_deg: GOLDEN_HOUR_LIGHTING_PRESET.sun.azimuthDeg,
          sun_intensity: GOLDEN_HOUR_LIGHTING_PRESET.sun.intensity,
          sun_color: GOLDEN_HOUR_LIGHTING_PRESET.sun.colorHex,
          hemi_intensity: GOLDEN_HOUR_LIGHTING_PRESET.hemisphere.intensity,
          fill_light_enabled: GOLDEN_HOUR_LIGHTING_PRESET.fillLight.enabled,
          env_map_intensity: GOLDEN_HOUR_LIGHTING_PRESET.environment.intensity,
          csm_cascades: GOLDEN_HOUR_LIGHTING_PRESET.shadows.cascades,
          csm_splits_m: [...GOLDEN_HOUR_LIGHTING_PRESET.shadows.splitsM],
          csm_map_size: GOLDEN_HOUR_LIGHTING_PRESET.shadows.mapSize,
          aerial_stage: GOLDEN_HOUR_LIGHTING_PRESET.aerial.stage,
          tonemap_operator: GOLDEN_HOUR_LIGHTING_PRESET.tonemap.operator,
        }
        : {
          id: 'diagnostic_snapshot_inherited',
          mode: 'diagnostic',
          inherits_snapshot_effective_lighting: true,
          sun_auto_rotation_forbidden: true,
        },
      world_stats_by_snapshot: parsed.worldStatsByKey || {},
      shots: shotMetrics,
      console_errors: parsed.consoleErrors || [],
    };
    fs.writeFileSync(metricsOutPath, JSON.stringify(metricsPayload, null, 2) + '\n', 'utf8');

    if (totalSkippedGlbs > 0) {
      throw new Error(`[WP-060-B] Non-zero skipped_glbs (${totalSkippedGlbs}) detected!`);
    }
    if ((parsed.consoleErrors || []).length > 0) {
      console.warn('[V07-PROOF] Console errors:', parsed.consoleErrors.join(' | '));
    }
    console.log(`[V07-PROOF] Completed ${parsed.results.length} shot(s) in ${elapsedMs}ms -> ${args.outDir} (metrics: ${metricsOutPath})`);
  } finally {
    await new Promise((r) => server.close(r));
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  main().catch((err) => {
    console.error('[V06-PROOF] Fatal error:', err);
    process.exit(1);
  });
}
