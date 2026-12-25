import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeSha256Hex, decodeCvox } from '../scripts/export/lib/voxel-pack-format.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const LOCAL_STAMPS_PATH = path.join(REPO_ROOT, 'godot/data/local_stamps_v1.json');
const STAMPS_DIR = path.join(REPO_ROOT, 'data/worldgen/stamps');
const STAMPS_README_PATH = path.join(STAMPS_DIR, 'README.md');
const LANDFORM_CATALOG_PATH = path.join(REPO_ROOT, 'data/worldgen/landforms/catalog.v1.json');
const REVIEWS_PATH = path.join(REPO_ROOT, 'data/asset_standards/world_tag_reviews.v1.json');
const REGISTRY_PATH = path.join(REPO_ROOT, 'godot/data/full_catalog_registry.json');
const ATLAS_PATH = path.join(REPO_ROOT, 'godot/data/world_atlas_v1.json');
const LOCAL_DETAIL_GD_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_local_detail.gd');
const EXPORTER_PATH = path.join(REPO_ROOT, 'scripts/export/export-local-stamps.mjs');

const localStampsDoc = JSON.parse(fs.readFileSync(LOCAL_STAMPS_PATH, 'utf8'));
const landformCatalog = JSON.parse(fs.readFileSync(LANDFORM_CATALOG_PATH, 'utf8'));
const reviewsDoc = JSON.parse(fs.readFileSync(REVIEWS_PATH, 'utf8'));
const registryDoc = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
const atlasDoc = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));
const localDetailSrc = fs.readFileSync(LOCAL_DETAIL_GD_PATH, 'utf8');
const exporterSrc = fs.readFileSync(EXPORTER_PATH, 'utf8');
const readmeText = fs.readFileSync(STAMPS_README_PATH, 'utf8');

const registryById = new Map((registryDoc.entries ?? []).map(row => [row.id, row]));
const reviewById = new Map((reviewsDoc.entries ?? []).map(row => [row.assetId, row]));
const FORBIDDEN_MATERIAL_IDS = new Set([1, 19, 20, 21, 29]);
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;

const ROAD_VERGE_IDS = [
  'c5_bio_rutted_cobble_verge_milestone',
  'c5_bio_mossy_flagstone_terrace_steps',
  'c5_bio_dry_stone_lichen_field_wall',
];

function extractConstBlock(source, constName) {
  const start = source.indexOf(`const ${constName}`);
  assert.ok(start >= 0, `Expected const ${constName} in seed_local_detail.gd`);
  const eqIdx = source.indexOf('=', start);
  assert.ok(eqIdx >= 0, `Expected '=' assignment for ${constName}`);
  const brace = source.indexOf('{', eqIdx);
  const bracket = source.indexOf('[', eqIdx);
  const openIdx = (brace >= 0 && (bracket < 0 || brace < bracket)) ? brace : bracket;
  assert.ok(openIdx >= 0, `Expected opening delimiter for ${constName}`);
  const openChar = source[openIdx];
  const closeChar = openChar === '{' ? '}' : ']';
  let depth = 0;
  let inStr = false;
  for (let i = openIdx; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '"' && source[i - 1] !== '\\') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  assert.fail(`Unclosed const ${constName}`);
}

test('1. local_stamps_v1.json expands cleanly from 3 to all 24 classified terrain_stamp assets while preserving capital parity', () => {
  assert.equal(localStampsDoc.schemaVersion, 1);
  assert.equal(localStampsDoc.stampCatalogCount, 24);

  const capitalEntries = localStampsDoc.entries ?? {};
  const wildernessEntries = localStampsDoc.wildernessEntries ?? {};
  assert.deepEqual(
    Object.keys(capitalEntries),
    ROAD_VERGE_IDS,
    'entries must preserve the exact 3 surveyed road-verge stamps for headless_r6_local_detail.gd parity'
  );
  assert.equal(Object.keys(wildernessEntries).length, 21, 'wildernessEntries must contain all 21 remaining wilderness stamps');

  const expectedIds = landformCatalog.entries
    .filter(row => row.integration?.mode === 'terrain_stamp')
    .map(row => row.assetId)
    .sort();
  assert.equal(expectedIds.length, 24, 'catalog.v1.json should classify exactly 24 terrain_stamp assets');

  const bundledIds = [...Object.keys(capitalEntries), ...Object.keys(wildernessEntries)].sort();
  assert.deepEqual(bundledIds, expectedIds, 'local_stamps_v1.json must bundle 100% of classified terrain_stamp assets');
});

test('2. Every one of the 24 stamps passes Rust SurfaceStamp, CVOX checksum, material, and registry contracts', () => {
  const allEntries = {
    ...(localStampsDoc.entries ?? {}),
    ...(localStampsDoc.wildernessEntries ?? {}),
  };

  for (const [assetId, entry] of Object.entries(allEntries)) {
    // Catalog & review checks
    const reg = registryById.get(assetId);
    assert.ok(reg, `${assetId} must exist in full_catalog_registry.json`);
    assert.equal(reg.category, 'biome_wonder', `${assetId} must be category biome_wonder`);
    assert.equal(reg.worldBakeRoute, 'world_glb', `${assetId} must have worldBakeRoute=world_glb`);
    assert.ok(typeof reg.glbRelPath === 'string' && reg.glbRelPath.length > 0, `${assetId} must have non-empty glbRelPath`);

    const rev = reviewById.get(assetId);
    assert.ok(rev, `${assetId} must exist in world_tag_reviews.v1.json`);
    assert.equal(rev.reviewStatus, 'reviewed', `${assetId} must be reviewed`);
    assert.equal(rev.world?.integration?.mode, 'terrain_stamp', `${assetId} review mode must be terrain_stamp`);

    // On-disk stamp JSON + bed/subject CVOX artifacts under data/worldgen/stamps/
    const jsonPath = path.join(STAMPS_DIR, `${assetId}.json`);
    assert.ok(fs.existsSync(jsonPath), `Missing on-disk stamp JSON: ${assetId}.json`);
    const rawJsonBytes = fs.readFileSync(jsonPath);
    assert.equal(computeSha256Hex(rawJsonBytes), entry.sourceSha256, `${assetId} sourceSha256 mismatch`);

    const diskStamp = JSON.parse(rawJsonBytes.toString('utf8'));
    const bedFile = path.join(STAMPS_DIR, diskStamp.geometry.bed.file);
    const subjectFile = path.join(STAMPS_DIR, diskStamp.geometry.subject.file);
    assert.ok(fs.existsSync(bedFile), `Missing on-disk bed CVOX for ${assetId}`);
    assert.ok(fs.existsSync(subjectFile), `Missing on-disk subject CVOX for ${assetId}`);
    assert.equal(computeSha256Hex(fs.readFileSync(bedFile)), diskStamp.geometry.bed.sha256);
    assert.equal(computeSha256Hex(fs.readFileSync(subjectFile)), diskStamp.geometry.subject.sha256);

    // Rust SurfaceStamp::from_json contract checks
    const surface = JSON.parse(entry.stampJson);
    assert.equal(surface.schemaVersion, 1);
    assert.equal(surface.sourceAssetId, assetId);
    assert.equal(surface.scaleSemantic, 'world_scale');
    assert.equal(surface.previewOnlyMesh, false);
    assert.ok(Number.isFinite(surface.referenceYM));
    const axisLen = Math.hypot(surface.axisXZ[0], surface.axisXZ[1]);
    assert.ok(Math.abs(axisLen - 1.0) < 1e-6, `${assetId} axisXZ must be unit length`);
    assert.ok(Math.abs(surface.grid.cellSizeM - 0.05) < 1e-9, `${assetId} cellSizeM must be 0.05 m`);
    assert.ok(surface.grid.width >= 1 && surface.grid.width <= 512);
    assert.ok(surface.grid.depth >= 1 && surface.grid.depth <= 512);

    const n = surface.grid.width * surface.grid.depth;
    assert.equal(surface.coverage.length, n);
    assert.equal(surface.heightDeltaMm.length, n);
    assert.equal(surface.semanticMaterialIds.length, n);
    let coveredCount = 0;
    for (let i = 0; i < n; i += 1) {
      const cov = surface.coverage[i];
      const mat = surface.semanticMaterialIds[i];
      const dh = surface.heightDeltaMm[i];
      if (cov === 0) {
        assert.equal(mat, 0);
        assert.equal(dh, 0);
      } else {
        assert.equal(cov, 1);
        assert.ok(mat >= 2 && mat <= 32 && !FORBIDDEN_MATERIAL_IDS.has(mat), `${assetId} invalid surface material id ${mat}`);
        assert.ok(dh >= -32768 && dh <= 32767, `${assetId} heightDeltaMm must fit in i16`);
        coveredCount += 1;
      }
    }
    assert.ok(coveredCount > 0, `${assetId} must cover at least one column`);

    // Bearing & subject CVOX binary decoding + SHA-256 + 0.05 m pitch
    const bearingBytes = Buffer.from(entry.bearingCvox, 'base64');
    const subjectBytes = Buffer.from(entry.subjectCvox, 'base64');
    assert.equal(computeSha256Hex(bearingBytes), entry.bearingSha256, `${assetId} bearingSha256 mismatch`);
    assert.equal(computeSha256Hex(subjectBytes), entry.subjectSha256, `${assetId} subjectSha256 mismatch`);

    const bearing = decodeCvox(bearingBytes);
    const subject = decodeCvox(subjectBytes);
    assert.ok(Math.abs(bearing.voxelSizeMeters - 0.05) < 1e-8, `${assetId} bearing CVOX pitch must be 0.05 m`);
    assert.ok(Math.abs(subject.voxelSizeMeters - 0.05) < 1e-8, `${assetId} subject CVOX pitch must be 0.05 m`);
    assert.deepEqual([bearing.dimX, bearing.dimY, bearing.dimZ], [subject.dimX, subject.dimY, subject.dimZ]);
    assert.ok(bearing.cells.some(c => c !== 0), `${assetId} bearing CVOX must be non-empty`);
    assert.ok(subject.cells.some(c => c !== 0), `${assetId} subject CVOX must be non-empty`);
    for (const layer of [bearing, subject]) {
      for (const pal of layer.palette) {
        assert.ok(
          !FORBIDDEN_MATERIAL_IDS.has(pal.semanticMaterialId),
          `${assetId} contains forbidden semantic material id ${pal.semanticMaterialId}`
        );
      }
    }

    // Placement metadata present
    assert.ok(entry.metadata && Array.isArray(entry.metadata.biomes) && entry.metadata.biomes.length > 0);
    assert.ok(Array.isArray(entry.metadata.boundsM) && entry.metadata.boundsM.length === 3);
  }
});

test('3. All 13 authored biome belts + roadside approaches + subterranean zones are covered in local_stamps_v1.json and seed_local_detail.gd', () => {
  const atlasBeltIds = (atlasDoc.belts ?? []).map(b => b.id);
  assert.equal(atlasBeltIds.length, 13, 'world_atlas_v1.json should define 13 biome belts');

  const allEntries = {
    ...(localStampsDoc.entries ?? {}),
    ...(localStampsDoc.wildernessEntries ?? {}),
  };

  // Verify JSON metadata covers all 13 belts
  const coveredInJson = new Set();
  for (const entry of Object.values(allEntries)) {
    for (const beltId of entry.metadata?.biomeBelts ?? []) {
      coveredInJson.add(beltId);
    }
  }
  for (const beltId of atlasBeltIds) {
    assert.ok(coveredInJson.has(beltId), `local_stamps_v1.json metadata must cover biome belt "${beltId}"`);
  }

  // Verify seed_local_detail.gd belt pools cover all 13 belts and reference only valid bundled stamp IDs
  const poolsBlock = extractConstBlock(localDetailSrc, 'WILDERNESS_BELT_STAMP_POOLS');
  const roadsideBlock = extractConstBlock(localDetailSrc, 'WILDERNESS_ROADSIDE_STAMPS');
  const subterraneanBlock = extractConstBlock(localDetailSrc, 'SUBTERRANEAN_STAMPS');

  for (const beltId of atlasBeltIds) {
    assert.ok(poolsBlock.includes(`"${beltId}":`), `WILDERNESS_BELT_STAMP_POOLS must define belt "${beltId}"`);
  }

  const referencedIds = new Set();
  for (const block of [poolsBlock, roadsideBlock, subterraneanBlock]) {
    for (const m of block.matchAll(/"(c\d+_[a-z0-9_]+)"/g)) {
      referencedIds.add(m[1]);
    }
  }
  assert.equal(referencedIds.size, 24, `seed_local_detail.gd should wire all 24 extracted terrain stamps (got ${referencedIds.size})`);
  for (const id of referencedIds) {
    assert.ok(Object.hasOwn(allEntries, id), `seed_local_detail.gd references unbundled stamp "${id}"`);
  }
});

test('4. seed_local_detail.gd exposes wilderness chunk planning & mounting while keeping Round 6 capital parity', () => {
  // Capital Round 6 parity hooks preserved
  assert.match(localDetailSrc, /func install\(plan: Dictionary, world: Node, patch: Node, hydrator: RefCounted, seed_value: int, focus: Vector3\)/);
  assert.match(localDetailSrc, /_stamps\s*=\s*Stamp\.entries\(\)/);
  assert.match(localDetailSrc, /func release\(replacement: Node = null\)/);
  assert.match(localDetailSrc, /func stats\(\) -> Dictionary/);

  // New wilderness stamp APIs
  assert.match(localDetailSrc, /static func all_stamp_entries\(/);
  assert.match(localDetailSrc, /func plan_wilderness_stamps_for_chunk\(/);
  assert.match(localDetailSrc, /func mount_wilderness_chunk_stamps\(/);
  assert.match(localDetailSrc, /func unmount_wilderness_chunk_stamps\(/);
  assert.match(localDetailSrc, /func clear_wilderness_stamps\(/);
  assert.match(localDetailSrc, /func get_wilderness_stamp_summary\(/);
  assert.match(localDetailSrc, /Composition\.resolve_biome_belt\(/);
  assert.match(localDetailSrc, /_find_nearest_road_in_chunk\(/);
  assert.match(localDetailSrc, /MAX_NATIVE_PATCH_STAMPS\s*:=\s*128/);

  // Verify preloads resolve and no duplicate functions / space indentation / delimiter errors
  for (const m of localDetailSrc.matchAll(/preload\("res:\/\/([^"]+)"\)/g)) {
    const target = path.join(REPO_ROOT, 'godot', m[1]);
    assert.ok(fs.existsSync(target), `Missing preload target: res://${m[1]}`);
  }
  const seenFuncs = new Set();
  for (const m of localDetailSrc.matchAll(/^(?:static\s+)?func\s+([a-zA-Z0-9_]+)\s*\(/gm)) {
    assert.ok(!seenFuncs.has(m[1]), `Duplicate function in seed_local_detail.gd: ${m[1]}`);
    seenFuncs.add(m[1]);
  }
  const lines = localDetailSrc.split('\n');
  const spaceIndented = lines.filter(l => /^ +/.test(l) && !/^ *#/.test(l) && l.trim() !== '');
  assert.equal(spaceIndented.length, 0, 'seed_local_detail.gd must use tab indentation consistently');
});

test('5. Hygiene: zero spaced middots and zero Unicode emoji across all touched files', () => {
  for (const [label, text] of [
    ['scripts/export/export-local-stamps.mjs', exporterSrc],
    ['godot/scripts/seed_local_detail.gd', localDetailSrc],
    ['data/worldgen/stamps/README.md', readmeText],
    ['tests/local-stamps-wilderness.test.js', fs.readFileSync(__filename, 'utf8')],
  ]) {
    assert.ok(!text.includes(' \u00b7 '), `${label} must not contain spaced middot`);
    assert.ok(!EMOJI_PATTERN.test(text), `${label} must not contain Unicode emoji`);
  }
});
