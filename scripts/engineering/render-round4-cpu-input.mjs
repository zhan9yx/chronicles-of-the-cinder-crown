#!/usr/bin/env node
/**
 * Convert a live Godot world dump (V5-03 `seed_v5_surface_channels_v2` or legacy v1)
 * to a packed binary triangle stream + 24-layer PBR texture pack for the offline
 * CPU PBR Material & Lighting Diagnostic Replay rasterizer.
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  getRound4Camera,
  getRound4Lighting,
  getV5SceneEnvironment,
  getV5SurfaceMetadata,
  readRound4Snapshots,
} from './lib/round4-replay-data.mjs';
import {
  ROUND4_TRIANGLE_BYTES,
  V5_TRIANGLE_BYTES,
  writeRound4Triangles,
  writeV5Triangles,
} from './lib/round4-triangles.mjs';
import { validateWorldDumpIntegrity } from './render-r6-capture.mjs';
import { buildKitPaletteLegend } from './lib/v5-preview/palette.mjs';
import { V5_RENDER_BACKEND, V5_REPLAY_SCHEMA } from './lib/v5-preview/provenance.mjs';
import {
  DEFAULT_INTERIOR_MANIFEST_REL,
  ensureCachedInteriorKitBinaryPack,
  ensureCachedSurfaceKitBinaryPack,
} from './lib/v5-preview/surface-kit-pack.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

const { values: args } = parseArgs({ options: {
  'snapshot-dir': { type: 'string', default: path.join(ROOT, 'artifacts/round4_proof/snapshots') },
  'out-dir': { type: 'string', default: path.join(ROOT, 'artifacts/round4_proof/cpu_input') },
  shots: { type: 'string' },
  width: { type: 'string', default: '1920' },
  height: { type: 'string', default: '1080' },
  'legacy-v1': { type: 'boolean', default: false },
  'disable-frustum-cull': { type: 'boolean', default: false },
  'strict-v5': { type: 'boolean', default: false },
  help: { type: 'boolean' },
} });

if (args.help) {
  console.log(
    'render-round4-cpu-input.mjs --snapshot-dir DIR --out-dir DIR [--shots ID,ID] [--width 1920 --height 1080] [--legacy-v1] [--disable-frustum-cull] [--strict-v5]',
  );
  process.exit(0);
}

const width = Number(args.width);
const height = Number(args.height);
if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
  throw new Error('Invalid image dimensions');
}

const input = path.resolve(args['snapshot-dir']);
const output = path.resolve(args['out-dir']);
const entries = readRound4Snapshots(input, args.shots?.split(',').filter(Boolean));
fs.mkdirSync(output, { recursive: true });

let surfaceKitSummary = null;
let texPackInfo = null;
let interiorKitSummary = null;
let interiorTexPackInfo = null;
if (!args['legacy-v1']) {
  const cachedPack = ensureCachedSurfaceKitBinaryPack(ROOT, path.join(output, 'v5_surface_kits.bin'), { strict: true });
  surfaceKitSummary = cachedPack.summary;
  texPackInfo = cachedPack.texPackInfo;
  if (fs.existsSync(path.join(ROOT, DEFAULT_INTERIOR_MANIFEST_REL))) {
    const cachedInt = ensureCachedInteriorKitBinaryPack(ROOT, path.join(output, 'interior_kits.bin'), { strict: true });
    interiorKitSummary = cachedInt.summary;
    interiorTexPackInfo = cachedInt.texPackInfo;
  }
}

const sharedGlbCache = new Map();
for (const entry of entries) {
  const camera = getRound4Camera(entry, width / height);
  const lighting = getRound4Lighting(entry);
  const binary = fs.readFileSync(entry.binaryPath);
  const snapshotSha = sha256(fs.readFileSync(entry.snapshotPath));
  const worldDumpSha = sha256(fs.readFileSync(entry.dumpPath));
  const binarySha = sha256(binary);

  const isV5Dump = entry.dump.surface_channels_schema === 'seed_v5_surface_channels_v2';
  if (isV5Dump || args['strict-v5']) {
    const integrity = validateWorldDumpIntegrity(entry.dump, binary);
    if (!integrity.ok) {
      throw new Error(`${entry.id}: V5-03 world dump integrity rejected: ${JSON.stringify(integrity.errors)}`);
    }
  }

  const triPath = path.join(output, `${entry.id}.tri`);
  const tmpPath = `${triPath}.${process.pid}.tmp`;
  const fd = fs.openSync(tmpPath, 'wx');
  let geometry;
  try {
    if (args['legacy-v1']) {
      geometry = writeRound4Triangles(entry, binary, fd, ROOT, camera, width / height, {
        glbCache: sharedGlbCache,
      });
    } else {
      geometry = writeV5Triangles(entry, binary, fd, ROOT, camera, width / height, {
        disableFrustumCull: args['disable-frustum-cull'],
        glbCache: sharedGlbCache,
      });
    }
  } catch (error) {
    fs.rmSync(tmpPath, { force: true });
    throw new Error(`${entry.id}: ${error.message}`, { cause: error });
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmpPath, triPath);

  const rawResidency = (entry.dump.array_meshes ?? []).find((mesh) => mesh?.horizon_residency)?.horizon_residency;
  const horizonResidency = rawResidency && Array.isArray(rawResidency.near_resident_tiles)
    ? rawResidency
    : { near_tile_size_m: 0, near_tile_origin: [0, 0], near_resident_tiles: [] };

  if (args['legacy-v1']) {
    fs.writeFileSync(path.join(output, `${entry.id}.json`), `${JSON.stringify({
      schema: 'seed_round4_cpu_triangle_stream_v1',
      shot: entry.id,
      ...camera,
      ...lighting,
      width,
      height,
      triangleBytes: ROUND4_TRIANGLE_BYTES,
      geometry,
      sceneDigest: entry.snapshot.provenance?.scene_digest ?? '',
      geometryDigest: entry.dump.geometry_digest ?? '',
      horizonResidency,
      alphaCoverage: geometry.foliageCutoutInstances > 0
        ? 'Captured habitat alpha atlas clipped in UV space, GLB masks sampled per triangle, blend coverage approximated'
        : 'GLB masks sampled per triangle, habitat cards and blend coverage approximated',
      shadingInput: 'Godot exported vertex albedo and GLB texture samples in sRGB',
    }, null, 2)}\n`);
    console.log(`${entry.id} [v1]: ${geometry.written.toLocaleString()} triangles, ${lighting.lights.length} local lights`);
    continue;
  }

  const sceneEnvironment = getV5SceneEnvironment(entry);
  const surfaceMetadata = getV5SurfaceMetadata(entry);
  const { ownerLegend, ...geometrySummary } = geometry;

  fs.writeFileSync(path.join(output, `${entry.id}.json`), `${JSON.stringify({
    schema: V5_REPLAY_SCHEMA,
    renderBackend: V5_RENDER_BACKEND,
    isNativeGodotGpu: false,
    shot: entry.id,
    ...camera,
    ...lighting,
    width,
    height,
    triangleBytes: V5_TRIANGLE_BYTES,
    texPackFile: path.basename(texPackInfo.path),
    texPackSha256: texPackInfo.sha256,
    surfaceKitSummary,
    interiorTexPackFile: interiorTexPackInfo ? path.basename(interiorTexPackInfo.path) : null,
    interiorTexPackSha256: interiorTexPackInfo ? interiorTexPackInfo.sha256 : null,
    interiorKitSummary,
    kitPalette: buildKitPaletteLegend(),
    sceneEnvironment,
    surfaceMetadata,
    horizonResidency,
    geometry: geometrySummary,
    ownerLegend,
    sceneDigest: entry.snapshot.provenance?.scene_digest ?? '',
    geometryDigest: entry.dump.geometry_digest ?? '',
    snapshotSha256: snapshotSha,
    worldDumpSha256: worldDumpSha,
    binarySha256: binarySha,
    shadingInput: 'V5-04 perspective-correct 24-layer PBR Texture2DArray + linear vertex/GLB material replay (approximate CPU lighting, NOT native Godot GPU)',
  }, null, 2)}\n`);

  console.log(
    `${entry.id} [v5-pbr]: ${geometry.written.toLocaleString()} triangles`
    + ` (${geometry.v2SurfaceTriangles.toLocaleString()} v2 surface, ${(geometry.interiorArrayTriangles ?? 0).toLocaleString()} interior array, ${geometry.v1ArrayTerrainTriangles.toLocaleString()} v1 terrain array),`
    + ` ${sceneEnvironment.local_fixtures.visible_count} local lights, ${geometry.ownerCount} owners`,
  );
}
