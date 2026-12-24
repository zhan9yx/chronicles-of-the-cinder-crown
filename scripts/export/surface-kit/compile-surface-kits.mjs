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
export async function loadSurfaceKitModule(modulePath) {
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

  const sidecar = mod.surfaceKit ?? mod.surfaceKitSpec ?? mod.spec?.surfaceKit ?? null;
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
      out: { type: 'string' },
      resolution: { type: 'string' },
      'write-mips': { type: 'boolean' },
      check: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });

  if (values.help || !values.input || values.input.length === 0) {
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
