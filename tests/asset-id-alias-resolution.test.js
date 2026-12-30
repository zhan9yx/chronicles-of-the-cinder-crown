/**
 * @file tests/asset-id-alias-resolution.test.js
 * Focused SSOT parity test verifying:
 * - data/asset_standards/asset_id_aliases.v1.json structural invariants
 * - JS AssetIdAliases.js (SSOT consumer) 1:1 resolution + edge-case safety
 * - Godot godot/data/asset_id_aliases_v1.gd mirror + godot/scripts/seed_asset_id.gd contract
 * - PackLoader.loadAssetEntry(retiredPackId, retiredId) -> canonical entry parity
 * - Zero `three` imports and zero circular import between AssetIdAliases.js and PackLoader.js
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { renderGodotAssetIdAliases } from '../scripts/export/sync-asset-id-aliases.mjs';
import {
  isRetiredAssetId,
  resolveCanonicalAssetId,
  resolveCanonicalAssetRef,
} from '../src/content/packs/AssetIdAliases.js';
import { createRuntimePackLoader } from '../src/core/asset_runtime/RuntimePackLoader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const ALIAS_JSON_PATH = path.join(REPO_ROOT, 'data/asset_standards/asset_id_aliases.v1.json');
const GODOT_DATA_PATH = path.join(REPO_ROOT, 'godot/data/asset_id_aliases_v1.gd');
const GODOT_RESOLVER_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_asset_id.gd');
const JS_ALIASES_PATH = path.join(REPO_ROOT, 'src/content/packs/AssetIdAliases.js');
const JS_PACK_LOADER_PATH = path.join(REPO_ROOT, 'src/content/packs/PackLoader.js');

function readAliasRegistry() {
  return JSON.parse(fs.readFileSync(ALIAS_JSON_PATH, 'utf8'));
}

function parseGodotTargetsDict(source) {
  const blockMatch = /const\s+TARGETS\s*:\s*Dictionary\s*=\s*\{([\s\S]*?)\}/.exec(source);
  assert.ok(blockMatch, 'godot/data/asset_id_aliases_v1.gd must define const TARGETS: Dictionary');
  const targets = new Map();
  const entryPattern = /"([^"]+)"\s*:\s*"([^"]+)"\s*,?/g;
  let match;
  while ((match = entryPattern.exec(blockMatch[1])) !== null) {
    assert.equal(targets.has(match[1]), false, `Duplicate Godot alias key: ${match[1]}`);
    targets.set(match[1], match[2]);
  }
  return targets;
}

test('asset_id_aliases.v1.json satisfies schema, acyclicity, and non-empty reference invariants', () => {
  const registry = readAliasRegistry();
  assert.equal(registry.schemaVersion, 1);
  assert.ok(registry.aliases && typeof registry.aliases === 'object');

  const entries = Object.entries(registry.aliases);
  assert.ok(entries.length > 0, 'Expected at least one registered asset ID alias');

  for (const [aliasId, meta] of entries) {
    assert.equal(typeof aliasId, 'string');
    assert.ok(aliasId.length > 0);
    assert.equal(typeof meta.canonicalId, 'string');
    assert.ok(meta.canonicalId.length > 0);
    assert.notEqual(aliasId, meta.canonicalId, `Self-referencing alias: ${aliasId}`);
    assert.equal(typeof meta.canonicalPackId, 'string');
    assert.ok(meta.canonicalPackId.length > 0);
    assert.equal(typeof meta.retiredPackId, 'string');
    assert.ok(meta.retiredPackId.length > 0);

    // Verify finite acyclic chain
    const seen = new Set([aliasId]);
    let cur = meta.canonicalId;
    while (Object.prototype.hasOwnProperty.call(registry.aliases, cur)) {
      assert.equal(seen.has(cur), false, `Cyclic alias chain involving ${cur}`);
      seen.add(cur);
      cur = registry.aliases[cur].canonicalId;
    }
  }
});

test('JS AssetIdAliases matches asset_id_aliases.v1.json 1:1 and handles edge keys safely', () => {
  const { aliases } = readAliasRegistry();

  assert.equal(resolveCanonicalAssetId('unknown_nonexistent_id'), 'unknown_nonexistent_id');
  assert.equal(resolveCanonicalAssetId('constructor'), 'constructor');
  assert.equal(resolveCanonicalAssetId('__proto__'), '__proto__');
  assert.equal(resolveCanonicalAssetId('toString'), 'toString');
  assert.equal(isRetiredAssetId('unknown_nonexistent_id'), false);
  assert.equal(isRetiredAssetId('constructor'), false);

  for (const [aliasId, meta] of Object.entries(aliases)) {
    let terminalId = meta.canonicalId;
    while (Object.prototype.hasOwnProperty.call(aliases, terminalId)) {
      terminalId = aliases[terminalId].canonicalId;
    }
    assert.equal(resolveCanonicalAssetId(aliasId), terminalId);
    assert.equal(resolveCanonicalAssetId(terminalId), terminalId);
    assert.equal(isRetiredAssetId(aliasId), meta.catalogRemovalDeferred !== true);
    assert.equal(isRetiredAssetId(terminalId), false);

    assert.deepEqual(resolveCanonicalAssetRef(meta.retiredPackId, aliasId), {
      packId: meta.canonicalPackId,
      assetId: terminalId,
    });
    assert.deepEqual(resolveCanonicalAssetRef(meta.canonicalPackId, aliasId), {
      packId: meta.canonicalPackId,
      assetId: terminalId,
    });
    assert.deepEqual(resolveCanonicalAssetRef('unrelated_pack_id', aliasId), {
      packId: 'unrelated_pack_id',
      assetId: aliasId,
    });
  }
});

test('Godot alias mirror and seed_asset_id.gd maintain exact 1:1 parity with SSOT JSON', () => {
  const { aliases } = readAliasRegistry();
  const godotDataSource = fs.readFileSync(GODOT_DATA_PATH, 'utf8');
  const godotResolverSource = fs.readFileSync(GODOT_RESOLVER_PATH, 'utf8');

  assert.equal(godotDataSource, renderGodotAssetIdAliases());

  const godotTargets = parseGodotTargetsDict(godotDataSource);
  const expectedEntries = Object.entries(aliases);
  assert.equal(godotTargets.size, expectedEntries.length);

  for (const [aliasId, meta] of expectedEntries) {
    assert.equal(godotTargets.get(aliasId), meta.canonicalId);
  }

  assert.match(godotResolverSource, /preload\("res:\/\/data\/asset_id_aliases_v1\.gd"\)/);
  assert.match(godotResolverSource, /static\s+func\s+resolve_canonical_asset_id\s*\(/);
  assert.match(godotResolverSource, /Targets\.TARGETS\.size\(\)\s*\+\s*1/);
});

test('PackLoader.loadAssetEntry resolves every retired alias to the exact canonical pack entry', async () => {
  const { aliases } = readAliasRegistry();
  const loader = createRuntimePackLoader();
  try {
    for (const [aliasId, meta] of Object.entries(aliases)) {
      const canonical = await loader.loadAssetEntry(meta.canonicalPackId, meta.canonicalId);
      assert.ok(canonical, `Expected canonical entry ${meta.canonicalPackId}:${meta.canonicalId}`);
      assert.equal(canonical.id, meta.canonicalId);

      const viaAlias = await loader.loadAssetEntry(meta.retiredPackId, aliasId);
      assert.equal(viaAlias, canonical);
    }
  } finally {
    loader.dispose();
  }
});

test('AssetIdAliases.js and PackLoader.js have zero three imports and zero circular imports', () => {
  const aliasSrc = fs.readFileSync(JS_ALIASES_PATH, 'utf8');
  const loaderSrc = fs.readFileSync(JS_PACK_LOADER_PATH, 'utf8');

  assert.doesNotMatch(aliasSrc, /from\s+['"]three['"]|import\(\s*['"]three['"]/);
  assert.doesNotMatch(loaderSrc, /from\s+['"]three['"]|import\(\s*['"]three['"]/);
  assert.match(aliasSrc, /from\s+['"]\.\.\/\.\.\/\.\.\/data\/asset_standards\/asset_id_aliases\.v1\.json['"]/);
  assert.doesNotMatch(aliasSrc, /PackLoader/);
  assert.match(loaderSrc, /from\s+['"]\.\/AssetIdAliases\.js['"]/);
});
