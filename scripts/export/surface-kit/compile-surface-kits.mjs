#!/usr/bin/env node
/**
 * @file scripts/export/surface-kit/compile-surface-kits.mjs
 * Deterministic 24-Tile 0.05m Micro-Voxel Surface Kit Compiler & Texture2DArray
 * PBR Layer Baker (zero Three.js imports, zero native dependencies).
 *
 * Consumes 80x80 @ 0.05m voxel surface kit modules or in-memory grid snapshots,
 * validates schema, coverage, color richness, dry-shell compliance, and border
 * seams, bakes 160x160 or 320x320 albedo/normal/ormh PNGs + mip chains, and emits
 * surface_kit_array_manifest.json for Godot 4.7 Texture2DArray & Rust layer tables.
 */

import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { encodePngRgba } from '../lib/png-encoder.mjs';
import { loadSemanticMaterialTable } from '../lib/semantic-materials.mjs';
import { bakeSurfaceKitTextures } from './baker.mjs';
import {
  ALLOWED_RESOLUTIONS,
  REQUIRED_FOOTPRINT_M,
  REQUIRED_GRID_SIZE,
  REQUIRED_VOXEL_SIZE_M,
  SURFACE_KIT_SCHEMA_VERSION,
  SURFACE_ZONES,
  SURFACE_ZONE_INDEX,
  extractTopColumns,
  validateSurfaceKitGrid,
  validateSurfaceKitSidecar,
} from './schema.mjs';
import {
  CANONICAL_BASE_LAYERS_V2,
  DEFAULT_BINDING_PATH,
  DEFAULT_MANIFEST_PATH,
  EXTENSION_KITS_V2,
  SURFACE_BINDING_LAYER_COUNT,
  SURFACE_BINDING_SCHEMA_VERSION,
  validateSurfaceBindingV2,
  verifyCrossLanguageSurfaceBinding,
} from './binding.mjs';
import { buildCanonicalKitGrid } from './canonical-kits.mjs';

function snapshotVoxelGrid(grid) {
  return {
    dimX: grid.dimX,
    dimY: grid.dimY,
    dimZ: grid.dimZ,
    voxelSizeMeters: grid.voxelSizeMeters,
    materialKeys: [...grid.materialKeys],
    cells: new Uint32Array(grid.cells),
  };
}

/**
 * Loads a surface kit JS/MJS module using the standard VoxelCraftGrid inspectGrid
 * hook (compatible with cloud ground_surface_kits/*.js and biome standalone modules).
 */
export async function loadSurfaceKitModule(modulePath, { sidecarOverride = null } = {}) {
  const absPath = path.resolve(modulePath);
  const mod = await import(pathToFileURL(absPath).href);
  const buildFn = typeof mod.buildVisual === 'function'
    ? (ctx) => mod.buildVisual(ctx)
    : typeof mod.build === 'function'
      ? (ctx) => mod.build(mod.entryId ?? mod.spec?.id ?? path.basename(absPath, path.extname(absPath)), ctx)
      : null;

  if (!buildFn) {
    throw new Error(`${absPath}: module must export buildVisual(ctx) or build(id, ctx)`);
  }

  let capturedGrid = null;
  let handle = null;
  try {
    handle = buildFn({
      lodLevel: 0,
      inspectGrid(grid, part = 'root') {
        if (part === 'root' && !capturedGrid) {
          capturedGrid = snapshotVoxelGrid(grid);
        }
      },
    });
    if (!capturedGrid && handle?.grid) {
      capturedGrid = snapshotVoxelGrid(handle.grid);
    }
  } finally {
    if (handle && typeof handle.dispose === 'function') {
      handle.dispose();
    }
  }

  if (!capturedGrid) {
    throw new Error(`${absPath}: failed to capture VoxelCraftGrid via inspectGrid hook`);
  }

  const sidecar = sidecarOverride ?? mod.surfaceKit ?? mod.surfaceKitSpec ?? mod.spec?.surfaceKit ?? null;
  if (!sidecar) {
    throw new Error(`${absPath}: module must export surfaceKit (or spec.surfaceKit) sidecar`);
  }

  return {
    sourcePath: absPath,
    grid: capturedGrid,
    sidecar,
    fluidContainers: mod.spec?.fluidContainers ?? handle?.fluidContainers ?? [],
  };
}

/**
 * Validates and compiles a single surface kit ({ grid, sidecar, ... }) into
 * deterministic albedo, normal, and ORMH PBR layers + mip chains.
 */
export function compileSurfaceKit(input, options = {}) {
  const table = options.table ?? loadSemanticMaterialTable();
  const resolution = options.resolution ?? 160;
  if (!ALLOWED_RESOLUTIONS.includes(resolution)) {
    throw new RangeError(
      `Invalid resolution ${resolution}; must be one of ${ALLOWED_RESOLUTIONS.join(', ')}`
    );
  }

  const sidecarCheck = validateSurfaceKitSidecar(input.sidecar, { table });
  if (!sidecarCheck.valid) {
    throw new Error(
      `Surface kit sidecar validation failed (${input.sidecar?.id ?? 'unknown'}): ${sidecarCheck.errors.join('; ')}`
    );
  }

  const columns = extractTopColumns(input.grid, {
    table,
    heightDeltaMm: input.heightDeltaMm,
    wetnessHint: input.wetnessHint,
    roughnessHint: input.roughnessHint,
  });

  const gridCheck = validateSurfaceKitGrid(input.grid, input.sidecar, columns, {
    fluidContainers: input.fluidContainers,
    skipSeamCheck: options.skipSeamCheck,
    maxSeamHeightDeltaVoxels: options.maxSeamHeightDeltaVoxels,
    maxMeanSeamHeightDeltaVoxels: options.maxMeanSeamHeightDeltaVoxels,
    maxMeanSeamColorDeltaRgb: options.maxMeanSeamColorDeltaRgb,
  });

  if (!gridCheck.valid) {
    throw new Error(
      `Surface kit grid validation failed (${input.sidecar.id}): ${gridCheck.errors.join('; ')}`
    );
  }

  const baked = bakeSurfaceKitTextures(columns, input.sidecar, {
    resolution,
    bevelStepSlope: options.bevelStepSlope,
    bevelMatJointSlope: options.bevelMatJointSlope,
  });

  return {
    id: input.sidecar.id,
    sidecar: structuredClone(input.sidecar),
    columns,
    seamMetrics: gridCheck.seamMetrics,
    baked,
  };
}

function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * Compiles an ordered batch of surface kits and writes deterministic PNG layers,
 * optional mip PNGs, and surface_kit_array_manifest.json into outDir.
 */
export async function compileSurfaceKitBatch(inputs, options = {}) {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new Error('compileSurfaceKitBatch requires at least one surface kit input');
  }

  const resolution = options.resolution ?? 160;
  const writeMips = Boolean(options.writeMips);
  const checkOnly = Boolean(options.check);
  const outDir = options.outDir ? path.resolve(options.outDir) : null;

  const compiled = inputs.map((item) => compileSurfaceKit(item, options));
  compiled.sort((a, b) => a.sidecar.layerIndex - b.sidecar.layerIndex || a.id.localeCompare(b.id));

  const seenIds = new Set();
  const seenLayers = new Set();
  for (const kit of compiled) {
    if (seenIds.has(kit.id)) {
      throw new Error(`Duplicate surface kit id "${kit.id}"`);
    }
    seenIds.add(kit.id);
    if (seenLayers.has(kit.sidecar.layerIndex)) {
      throw new Error(`Duplicate surface kit layerIndex ${kit.sidecar.layerIndex} on "${kit.id}"`);
    }
    seenLayers.add(kit.sidecar.layerIndex);
  }

  const files = new Map();
  const manifestLayers = [];

  for (const kit of compiled) {
    const idxPad = String(kit.sidecar.layerIndex).padStart(2, '0');
    const albedoRel = `layers/${idxPad}_${kit.id}_albedo.png`;
    const normalRel = `layers/${idxPad}_${kit.id}_normal.png`;
    const ormhRel = `layers/${idxPad}_${kit.id}_ormh.png`;

    files.set(albedoRel, kit.baked.albedo.png);
    files.set(normalRel, kit.baked.normal.png);
    files.set(ormhRel, kit.baked.ormh.png);

    const mipFiles = { albedo: [], normal: [], ormh: [] };
    if (writeMips) {
      for (let m = 1; m < kit.baked.mipCount; m += 1) {
        const aMip = kit.baked.albedo.mips[m];
        const nMip = kit.baked.normal.mips[m];
        const oMip = kit.baked.ormh.mips[m];

        const aMipRel = `mips/${idxPad}_${kit.id}_albedo_m${m}.png`;
        const nMipRel = `mips/${idxPad}_${kit.id}_normal_m${m}.png`;
        const oMipRel = `mips/${idxPad}_${kit.id}_ormh_m${m}.png`;

        const aPng = encodePngRgba(aMip.width, aMip.height, aMip.rgba);
        const nPng = encodePngRgba(nMip.width, nMip.height, nMip.rgba);
        const oPng = encodePngRgba(oMip.width, oMip.height, oMip.rgba);

        files.set(aMipRel, aPng);
        files.set(nMipRel, nPng);
        files.set(oMipRel, oPng);

        mipFiles.albedo.push({ level: m, width: aMip.width, height: aMip.height, file: aMipRel });
        mipFiles.normal.push({ level: m, width: nMip.width, height: nMip.height, file: nMipRel });
        mipFiles.ormh.push({ level: m, width: oMip.width, height: oMip.height, file: oMipRel });
      }
    }

    manifestLayers.push({
      ...kit.sidecar,
      zoneIds: kit.sidecar.zones.map((z) => SURFACE_ZONE_INDEX[z]),
      distinctColorCount: kit.columns.distinctColorCount,
      detectedMaterials: kit.columns.detectedMaterials,
      seamMetrics: kit.seamMetrics,
      textures: {
        albedo: { file: albedoRel, sha256: kit.baked.albedo.sha256, colorSpace: 'srgb' },
        normal: { file: normalRel, sha256: kit.baked.normal.sha256, colorSpace: 'linear' },
        ormh: { file: ormhRel, sha256: kit.baked.ormh.sha256, colorSpace: 'linear' },
      },
      ...(writeMips ? { mipFiles } : {}),
    });
  }

  // Deterministic lookup table for Rust kit_primary/kit_secondary resolution by SurfaceZone
  const zoneLookup = Object.fromEntries(
    SURFACE_ZONES.map((zone) => [
      zone,
      manifestLayers
        .filter((layer) => layer.zones.includes(zone))
        .map((layer) => layer.layerIndex),
    ])
  );

  const manifest = {
    schemaVersion: SURFACE_KIT_SCHEMA_VERSION,
    generator: 'scripts/export/surface-kit/compile-surface-kits.mjs',
    footprintM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
    voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
    voxelSizeM: REQUIRED_VOXEL_SIZE_M,
    resolution,
    texelsPerVoxel: resolution / REQUIRED_GRID_SIZE,
    mipCount: compiled[0].baked.mipCount,
    filterTarget: 'filter_nearest_mipmap_anisotropic',
    textureArrays: {
      surface_albedo: {
        format: 'RGBA8_SRGB',
        width: resolution,
        height: resolution,
        layers: manifestLayers.map((l) => l.textures.albedo.file),
      },
      surface_normal: {
        format: 'RGBA8_UNORM',
        width: resolution,
        height: resolution,
        renormalizedMips: true,
        bevelTexels: 1,
        layers: manifestLayers.map((l) => l.textures.normal.file),
      },
      surface_ormh: {
        format: 'RGBA8_UNORM',
        width: resolution,
        height: resolution,
        channels: ['ao', 'roughness', 'puddle_mask', 'relative_height'],
        layers: manifestLayers.map((l) => l.textures.ormh.file),
      },
    },
    zoneLookup,
    layers: manifestLayers,
  };

  const manifestBytes = Buffer.from(stableJson(manifest), 'utf8');
  const manifestSha256 = createHash('sha256').update(manifestBytes).digest('hex');
  files.set('surface_kit_array_manifest.json', manifestBytes);

  if (outDir) {
    if (checkOnly) {
      for (const [relPath, expectedBytes] of files.entries()) {
        const target = path.join(outDir, relPath);
        const actual = await readFile(target);
        if (!Buffer.from(expectedBytes).equals(actual)) {
          throw new Error(`Stale surface kit artifact: ${relPath}`);
        }
      }
    } else {
      await mkdir(outDir, { recursive: true });
      const staging = await mkdtemp(path.join(outDir, '.surface-kit-stage-'));
      try {
        for (const [relPath, bytes] of files.entries()) {
          const stagedFile = path.join(staging, relPath);
          const finalFile = path.join(outDir, relPath);
          await mkdir(path.dirname(stagedFile), { recursive: true });
          await mkdir(path.dirname(finalFile), { recursive: true });
          await writeFile(stagedFile, bytes);
          await rename(stagedFile, finalFile);
        }
      } finally {
        await rm(staging, { recursive: true, force: true });
      }
    }
  }

  return {
    manifest,
    manifestSha256,
    compiled,
    files,
  };
}

/**
 * Compiles the full authoritative 24-layer V5-02 surface binding contract
 * (0..=23 aligned 1:1 with Rust `street_section.rs` and Godot `seed_surface_array.gdshaderinc`),
 * writes 72 base PNGs + optional mip PNGs + v2 `surface_kit_array_manifest.json`,
 * optionally emits/updates `data/asset_standards/surface_binding.v2.json` with exact
 * SHA-256 `textureHashes`, and runs cross-language consistency verification.
 */
export async function compileSurfaceBindingV2({
  repoRoot = process.cwd(),
  bindingPath = DEFAULT_BINDING_PATH,
  bindingSpec = null,
  outDir = null,
  resolution = 160,
  writeMips = true,
  writeBinding = false,
  pruneStale = true,
  check = false,
  verifyCrossLanguage = true,
} = {}) {
  if (!ALLOWED_RESOLUTIONS.includes(resolution)) {
    throw new RangeError(
      `Invalid resolution ${resolution}; must be one of ${ALLOWED_RESOLUTIONS.join(', ')}`
    );
  }

  const table = loadSemanticMaterialTable();
  const absRepoRoot = path.resolve(repoRoot);
  const absBindingPath = path.resolve(absRepoRoot, bindingPath);

  let sourceBinding = bindingSpec;
  if (!sourceBinding) {
    try {
      sourceBinding = JSON.parse(await readFile(absBindingPath, 'utf8'));
    } catch {
      sourceBinding = {
        schemaVersion: SURFACE_BINDING_SCHEMA_VERSION,
        contractId: 'seed_surface_binding_v2',
        frozenBaselineSha: '249a8cea',
        physicalSizeM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
        voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
        voxelSizeM: REQUIRED_VOXEL_SIZE_M,
        resolution,
        allowedResolutions: [...ALLOWED_RESOLUTIONS],
        layerCount: SURFACE_BINDING_LAYER_COUNT,
        authorities: {
          rust: 'rust/seed_core/src/relief/street_section.rs',
          shader: 'godot/shaders/seed_surface_array.gdshaderinc',
          loader: 'godot/scripts/seed_surface_array_loader.gd',
          manifest: DEFAULT_MANIFEST_PATH,
        },
        layers: CANONICAL_BASE_LAYERS_V2.map((l) => structuredClone(l)),
        extensionKits: EXTENSION_KITS_V2.map((e) => structuredClone(e)),
      };
    }
  }

  const preCheck = validateSurfaceBindingV2(sourceBinding, { requireHashes: false, table });
  if (!preCheck.valid) {
    throw new Error(`surface_binding.v2 validation failed: ${preCheck.errors.join('; ')}`);
  }

  const extSourceIds = new Set(
    (sourceBinding.extensionKits ?? []).map((e) => e.sourceAssetId)
  );

  const compiled = [];
  for (const spec of sourceBinding.layers) {
    if (extSourceIds.has(spec.sourceAssetId) || extSourceIds.has(spec.kitId)) {
      throw new Error(
        `Extension kit "${spec.sourceAssetId ?? spec.kitId}" cannot be compiled into base layer ${spec.layerIndex}`
      );
    }

    let grid;
    let fluidContainers = [];
    if (spec.sourceKind === 'canonical_generator') {
      grid = buildCanonicalKitGrid(spec.kitId);
    } else if (spec.sourceKind === 'authored_module') {
      const modPath = path.resolve(absRepoRoot, spec.sourceModule);
      const loaded = await loadSurfaceKitModule(modPath, {
        sidecarOverride: {
          schemaVersion: SURFACE_KIT_SCHEMA_VERSION,
          id: spec.kitId,
          sizeM: [...spec.physicalSizeM],
          grid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
          voxelSizeM: REQUIRED_VOXEL_SIZE_M,
          zones: [...spec.zones],
          grades: [...spec.grades],
          orientation: spec.orientation,
          seamlessMode: spec.seamlessMode,
          edgeCodes: [...spec.edgeCodes],
          semanticMaterials: [spec.semanticMaterial],
          heightRangeMm: [...spec.heightRangeMm],
          supportsWetness: spec.supportsWetness,
          supportsSnow: spec.supportsSnow,
          layerIndex: spec.layerIndex,
        },
      });
      grid = loaded.grid;
      fluidContainers = loaded.fluidContainers;
    } else {
      throw new Error(`Unsupported sourceKind "${spec.sourceKind}" on layer ${spec.layerIndex}`);
    }

    // Extract columns first to validate detected materials against required/forbidden lists
    const preCols = extractTopColumns(grid, { table });
    const detectedSet = new Set(preCols.detectedMaterials);
    for (const reqMat of spec.requiredMaterials ?? []) {
      if (!detectedSet.has(reqMat)) {
        throw new Error(
          `Layer ${spec.layerIndex} (${spec.kitId}) missing required material "${reqMat}"; detected=${JSON.stringify(preCols.detectedMaterials)}`
        );
      }
    }
    for (const forbMat of spec.forbiddenMaterials ?? []) {
      if (detectedSet.has(forbMat)) {
        throw new Error(
          `Layer ${spec.layerIndex} (${spec.kitId}) contains forbidden material "${forbMat}" (possible semantic swap!)`
        );
      }
    }

    const sidecar = {
      schemaVersion: SURFACE_KIT_SCHEMA_VERSION,
      id: spec.kitId,
      sizeM: [...spec.physicalSizeM],
      grid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
      voxelSizeM: REQUIRED_VOXEL_SIZE_M,
      zones: [...spec.zones],
      grades: [...spec.grades],
      orientation: spec.orientation,
      seamlessMode: spec.seamlessMode,
      edgeCodes: [...spec.edgeCodes],
      semanticMaterials: preCols.detectedMaterials.length > 0 ? preCols.detectedMaterials : [spec.semanticMaterial],
      heightRangeMm: [...spec.heightRangeMm],
      supportsWetness: spec.supportsWetness,
      supportsSnow: spec.supportsSnow,
      layerIndex: spec.layerIndex,
    };

    const bakedKit = compileSurfaceKit(
      { grid, sidecar, fluidContainers },
      { table, resolution }
    );
    compiled.push({ spec, kit: bakedKit });
  }

  compiled.sort((a, b) => a.spec.layerIndex - b.spec.layerIndex);

  const files = new Map();
  const manifestLayers = [];
  const bindingLayersOut = [];

  for (const { spec, kit } of compiled) {
    const idxPad = String(spec.layerIndex).padStart(2, '0');
    const albedoRel = `layers/${idxPad}_${spec.kitId}_albedo.png`;
    const normalRel = `layers/${idxPad}_${spec.kitId}_normal.png`;
    const ormhRel = `layers/${idxPad}_${spec.kitId}_ormh.png`;

    files.set(albedoRel, kit.baked.albedo.png);
    files.set(normalRel, kit.baked.normal.png);
    files.set(ormhRel, kit.baked.ormh.png);

    const mipFiles = { albedo: [], normal: [], ormh: [] };
    if (writeMips) {
      for (let m = 1; m < kit.baked.mipCount; m += 1) {
        const aMip = kit.baked.albedo.mips[m];
        const nMip = kit.baked.normal.mips[m];
        const oMip = kit.baked.ormh.mips[m];

        const aMipRel = `mips/${idxPad}_${spec.kitId}_albedo_m${m}.png`;
        const nMipRel = `mips/${idxPad}_${spec.kitId}_normal_m${m}.png`;
        const oMipRel = `mips/${idxPad}_${spec.kitId}_ormh_m${m}.png`;

        files.set(aMipRel, encodePngRgba(aMip.width, aMip.height, aMip.rgba));
        files.set(nMipRel, encodePngRgba(nMip.width, nMip.height, nMip.rgba));
        files.set(oMipRel, encodePngRgba(oMip.width, oMip.height, oMip.rgba));

        mipFiles.albedo.push({ level: m, width: aMip.width, height: aMip.height, file: aMipRel });
        mipFiles.normal.push({ level: m, width: nMip.width, height: nMip.height, file: nMipRel });
        mipFiles.ormh.push({ level: m, width: oMip.width, height: oMip.height, file: oMipRel });
      }
    }

    const textureHashes = {
      albedo: kit.baked.albedo.sha256,
      normal: kit.baked.normal.sha256,
      ormh: kit.baked.ormh.sha256,
    };

    bindingLayersOut.push({
      ...spec,
      textureHashes,
    });

    manifestLayers.push({
      schemaVersion: SURFACE_BINDING_SCHEMA_VERSION,
      layerIndex: spec.layerIndex,
      id: spec.kitId,
      kitId: spec.kitId,
      rustConst: spec.rustConst,
      shaderConst: spec.shaderConst,
      sourceKind: spec.sourceKind,
      sourceModule: spec.sourceModule,
      sourceAssetId: spec.sourceAssetId,
      purpose: spec.purpose,
      semanticId: spec.semanticId,
      semanticMaterial: spec.semanticMaterial,
      sizeM: [...spec.physicalSizeM],
      physicalSizeM: [...spec.physicalSizeM],
      grid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
      voxelSizeM: REQUIRED_VOXEL_SIZE_M,
      zones: [...spec.zones],
      zoneIds: spec.zones.map((z) => SURFACE_ZONE_INDEX[z]),
      grades: [...spec.grades],
      orientation: spec.orientation,
      seamlessMode: spec.seamlessMode,
      edgeCodes: [...spec.edgeCodes],
      semanticMaterials: [...kit.sidecar.semanticMaterials],
      detectedMaterials: [...kit.columns.detectedMaterials],
      requiredMaterials: [...(spec.requiredMaterials ?? [])],
      forbiddenMaterials: [...(spec.forbiddenMaterials ?? [])],
      heightRangeMm: [...spec.heightRangeMm],
      supportsWetness: spec.supportsWetness,
      supportsSnow: spec.supportsSnow,
      distinctColorCount: kit.columns.distinctColorCount,
      seamMetrics: kit.seamMetrics,
      textures: {
        albedo: { file: albedoRel, sha256: textureHashes.albedo, colorSpace: 'srgb' },
        normal: { file: normalRel, sha256: textureHashes.normal, colorSpace: 'linear' },
        ormh: { file: ormhRel, sha256: textureHashes.ormh, colorSpace: 'linear' },
      },
      ...(writeMips ? { mipFiles } : {}),
    });
  }

  const zoneLookup = Object.fromEntries(
    SURFACE_ZONES.map((zone) => [
      zone,
      manifestLayers
        .filter((layer) => layer.zones.includes(zone))
        .map((layer) => layer.layerIndex),
    ])
  );

  const bindingOut = {
    schemaVersion: SURFACE_BINDING_SCHEMA_VERSION,
    contractId: 'seed_surface_binding_v2',
    frozenBaselineSha: sourceBinding.frozenBaselineSha ?? '249a8cea',
    physicalSizeM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
    voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
    voxelSizeM: REQUIRED_VOXEL_SIZE_M,
    resolution,
    allowedResolutions: [...ALLOWED_RESOLUTIONS],
    layerCount: SURFACE_BINDING_LAYER_COUNT,
    authorities: {
      rust: 'rust/seed_core/src/relief/street_section.rs',
      shader: 'godot/shaders/seed_surface_array.gdshaderinc',
      loader: 'godot/scripts/seed_surface_array_loader.gd',
      manifest: DEFAULT_MANIFEST_PATH,
    },
    layers: bindingLayersOut,
    extensionKits: sourceBinding.extensionKits.map((e) => structuredClone(e)),
  };

  const bindingBytes = Buffer.from(stableJson(bindingOut), 'utf8');
  const bindingSha256 = createHash('sha256').update(bindingBytes).digest('hex');

  const manifest = {
    schemaVersion: SURFACE_BINDING_SCHEMA_VERSION,
    bindingContractId: bindingOut.contractId,
    bindingPath: DEFAULT_BINDING_PATH,
    bindingSha256,
    generator: 'scripts/export/surface-kit/compile-surface-kits.mjs',
    footprintM: [REQUIRED_FOOTPRINT_M, REQUIRED_FOOTPRINT_M],
    voxelGrid: [REQUIRED_GRID_SIZE, REQUIRED_GRID_SIZE],
    voxelSizeM: REQUIRED_VOXEL_SIZE_M,
    resolution,
    texelsPerVoxel: resolution / REQUIRED_GRID_SIZE,
    layerCount: SURFACE_BINDING_LAYER_COUNT,
    mipCount: compiled[0].kit.baked.mipCount,
    filterTarget: 'filter_nearest_mipmap_anisotropic',
    textureArrays: {
      surface_albedo: {
        format: 'RGBA8_SRGB',
        width: resolution,
        height: resolution,
        layers: manifestLayers.map((l) => l.textures.albedo.file),
      },
      surface_normal: {
        format: 'RGBA8_UNORM',
        width: resolution,
        height: resolution,
        renormalizedMips: true,
        bevelTexels: 1,
        layers: manifestLayers.map((l) => l.textures.normal.file),
      },
      surface_ormh: {
        format: 'RGBA8_UNORM',
        width: resolution,
        height: resolution,
        channels: ['ao', 'roughness', 'puddle_mask', 'relative_height'],
        layers: manifestLayers.map((l) => l.textures.ormh.file),
      },
    },
    zoneLookup,
    layers: manifestLayers,
    extensionKits: bindingOut.extensionKits.map((e) => ({
      extensionId: e.extensionId,
      sourceAssetId: e.sourceAssetId,
      semanticId: e.semanticId,
      semanticMaterial: e.semanticMaterial,
      orientation: e.orientation,
      forbidBaseLayerOverwrite: e.forbidBaseLayerOverwrite,
    })),
  };

  const manifestBytes = Buffer.from(stableJson(manifest), 'utf8');
  const manifestSha256 = createHash('sha256').update(manifestBytes).digest('hex');
  files.set('surface_kit_array_manifest.json', manifestBytes);

  const resolvedOutDir = outDir ? path.resolve(absRepoRoot, outDir) : null;
  if (resolvedOutDir) {
    if (check) {
      for (const [relPath, expectedBytes] of files.entries()) {
        const target = path.join(resolvedOutDir, relPath);
        const actual = await readFile(target);
        if (!Buffer.from(expectedBytes).equals(actual)) {
          throw new Error(`Stale surface kit artifact: ${relPath}`);
        }
      }
    } else {
      await mkdir(resolvedOutDir, { recursive: true });
      if (pruneStale) {
        for (const sub of ['layers', 'mips']) {
          const subDir = path.join(resolvedOutDir, sub);
          try {
            const existing = await readdir(subDir);
            for (const name of existing) {
              const rel = `${sub}/${name}`;
              if (!files.has(rel)) {
                await rm(path.join(subDir, name), { force: true });
              }
            }
          } catch {
            // subdir may not exist yet
          }
        }
      }
      const staging = await mkdtemp(path.join(resolvedOutDir, '.surface-kit-stage-'));
      try {
        for (const [relPath, bytes] of files.entries()) {
          const stagedFile = path.join(staging, relPath);
          const finalFile = path.join(resolvedOutDir, relPath);
          await mkdir(path.dirname(stagedFile), { recursive: true });
          await mkdir(path.dirname(finalFile), { recursive: true });
          await writeFile(stagedFile, bytes);
          await rename(stagedFile, finalFile);
        }
      } finally {
        await rm(staging, { recursive: true, force: true });
      }
    }
  }

  if (writeBinding && !check) {
    await mkdir(path.dirname(absBindingPath), { recursive: true });
    await writeFile(absBindingPath, bindingBytes);
  }

  let consistency = null;
  if (verifyCrossLanguage) {
    consistency = await verifyCrossLanguageSurfaceBinding({
      repoRoot: absRepoRoot,
      binding: bindingOut,
      manifest,
      manifestPath: resolvedOutDir
        ? path.join(resolvedOutDir, 'surface_kit_array_manifest.json')
        : DEFAULT_MANIFEST_PATH,
      verifyDiskFiles: Boolean(resolvedOutDir),
    });
    if (!consistency.valid) {
      throw new Error(
        `Cross-language surface binding verification failed:\n  - ${consistency.errors.join('\n  - ')}`
      );
    }
  }

  return {
    binding: bindingOut,
    bindingSha256,
    manifest,
    manifestSha256,
    compiled: compiled.map((c) => c.kit),
    files,
    consistency,
  };
}

async function collectModulePaths(inputPaths) {
  const result = [];
  for (const raw of inputPaths) {
    const abs = path.resolve(raw);
    const info = await stat(abs);
    if (info.isDirectory()) {
      const entries = (await readdir(abs)).sort();
      for (const name of entries) {
        if (name.endsWith('.js') || name.endsWith('.mjs')) {
          result.push(path.join(abs, name));
        }
      }
    } else {
      result.push(abs);
    }
  }
  return result;
}

async function runCli() {
  const { values } = parseArgs({
    options: {
      input: { type: 'string', multiple: true },
      binding: { type: 'string' },
      'write-binding': { type: 'boolean' },
      'verify-contract': { type: 'boolean' },
      out: { type: 'string' },
      resolution: { type: 'string' },
      'write-mips': { type: 'boolean' },
      check: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });

  if (values.help) {
    console.log(
      'Usage:\n' +
      '  Legacy batch: node scripts/export/surface-kit/compile-surface-kits.mjs ' +
      '--input <moduleOrDir> [--input ...] --out <dir> [--resolution 160|320] [--write-mips] [--check]\n' +
      '  Binding v2:   node scripts/export/surface-kit/compile-surface-kits.mjs ' +
      '--binding <surface_binding.v2.json> --out <dir> [--resolution 160|320] [--write-mips] [--write-binding] [--check]\n' +
      '  Verify only:  node scripts/export/surface-kit/compile-surface-kits.mjs --verify-contract'
    );
    return;
  }

  if (values['verify-contract']) {
    const res = await verifyCrossLanguageSurfaceBinding({
      repoRoot: process.cwd(),
      bindingPath: values.binding || DEFAULT_BINDING_PATH,
      verifyDiskFiles: true,
    });
    if (!res.valid) {
      throw new Error(`Contract verification failed:\n  - ${res.errors.join('\n  - ')}`);
    }
    console.log(
      `Verified V5-02 cross-language surface binding contract: ${res.checkedLayers}/24 layers, ` +
      `${res.checkedTextures}/72 textures, ${res.extensionKitCount} isolated extension kits`
    );
    return;
  }

  if (values.binding || values['write-binding']) {
    const resolution = values.resolution ? Number(values.resolution) : 160;
    const res = await compileSurfaceBindingV2({
      repoRoot: process.cwd(),
      bindingPath: values.binding || DEFAULT_BINDING_PATH,
      outDir: values.out || 'godot/assets/surface_kits',
      resolution,
      writeMips: values['write-mips'] ?? true,
      writeBinding: Boolean(values['write-binding']),
      check: Boolean(values.check),
      verifyCrossLanguage: true,
    });
    console.log(
      `${values.check ? 'Verified' : 'Compiled'} 24/24 V5-02 surface binding layers at ` +
      `${resolution}x${resolution} (${res.manifest.mipCount} mips), ` +
      `binding SHA-256: ${res.bindingSha256}, manifest SHA-256: ${res.manifestSha256}`
    );
    return;
  }

  if (!values.input || values.input.length === 0) {
    console.log(
      'Usage: node scripts/export/surface-kit/compile-surface-kits.mjs ' +
      '--input <moduleOrDir> [--input ...] --out <dir> [--resolution 160|320] [--write-mips] [--check]'
    );
    return;
  }

  const resolution = values.resolution ? Number(values.resolution) : 160;
  const modulePaths = await collectModulePaths(values.input);
  if (modulePaths.length === 0) {
    throw new Error('No .js/.mjs surface kit modules found in --input paths');
  }

  const loaded = [];
  for (const modPath of modulePaths) {
    loaded.push(await loadSurfaceKitModule(modPath));
  }

  const result = await compileSurfaceKitBatch(loaded, {
    outDir: values.out,
    resolution,
    writeMips: Boolean(values['write-mips']),
    check: Boolean(values.check),
  });

  console.log(
    `${values.check ? 'Verified' : 'Compiled'} ${result.compiled.length} surface kit(s) at ` +
    `${resolution}x${resolution} (${result.manifest.mipCount} mips), manifest SHA-256: ${result.manifestSha256}`
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runCli().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
