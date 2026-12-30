/**
 * @file tests/wp/W8-B7-10/full-round-b7-gates-and-hygiene.test.js
 * Wave 8 Track B Round B7 (W8-B7-10A): Full Round B7 Engineering Gates,
 * 13-Forbidden-Zone Write-Isolation Audit, Copy/IP & Text Hygiene Gate,
 * Zero-Static-Cycle Dependency Audit, and Cross-Package API Integration Smoke Suite.
 *
 * Designed for low memory overhead and deterministic single-process execution.
 * ZERO Unicode emojis and ZERO spaced middle-dot characters anywhere.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { CONTRACT_VERSION, validateTextHygiene } from '../../../src/contracts/validators.js';
import { createPackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { scanModules } from '../../../scripts/engineering/scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const FORBIDDEN_13_ZONES = Object.freeze([
  'src/main.js',
  'src/title/**',
  'src/ui/**',
  'src/contracts/**',
  'src/core/**',
  'src/save/**',
  'src/input/**',
  'src/controllers/**',
  'src/engine/**',
  'src/content/packs/**',
  'src/i18n/**',
  'src/world/HeroicMiniatureSculptor3D.js',
  'src/systems/WardrobeFashionAndDyeSystem3D.js',
]);

const EXPECTED_B7_NEW_MODULES = Object.freeze([
  'src/world/FixedHubSitePlans.js',
  'src/world/HubSitePlanCollisionGeometry.js',
  'src/network/SharedHubPresenceChannel.js',
  'src/systems/InteriorFurnishingAndFurnitureInteraction.js',
  'src/domain/hunting/ApexMonsterEcologyService.js',
  'src/domain/hunting/MonsterPartForgingService.js',
  'src/domain/hunting/index.js',
  'src/domain/combat/CrystalSkillModificationService.js',
  'src/domain/deepwell/HundredFloorDeepwellService.js',
  'src/domain/deepwell/index.js',
  'src/domain/worldevents/WarfrontAndCalamityDirector.js',
  'src/domain/worldevents/index.js',
]);

function matchesForbiddenZone(relPosixPath) {
  for (const pattern of FORBIDDEN_13_ZONES) {
    if (pattern.endsWith('/**')) {
      const prefix = pattern.slice(0, -2);
      if (relPosixPath.startsWith(prefix)) {
        return pattern;
      }
    } else if (relPosixPath === pattern) {
      return pattern;
    }
  }
  return null;
}

function readGitPorcelainEntries() {
  const raw = execFileSync('git', ['status', '--porcelain', '-uall'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  }).replace(/[\r\n]+$/, '');

  if (!raw) return [];
  const entries = [];
  for (const line of raw.split('\n')) {
    if (!line) continue;
    const status = line.slice(0, 2);
    let relPath = line.slice(3);
    if (relPath.includes(' -> ')) {
      relPath = relPath.split(' -> ').pop();
    }
    entries.push({ status, path: relPath });
  }
  return entries;
}

test('T(W8-B7-10)-1: 13 forbidden zones have 0 modifications and all Round B7 deliverables exist', () => {
  const entries = readGitPorcelainEntries();
  const forbiddenViolations = [];

  for (const item of entries) {
    const matchedZone = matchesForbiddenZone(item.path);
    if (matchedZone) {
      forbiddenViolations.push({
        status: item.status,
        path: item.path,
        zone: matchedZone,
      });
    }
  }

  assert.equal(
    forbiddenViolations.length,
    0,
    `Detected prohibited modifications in 13 forbidden zones: ${JSON.stringify(forbiddenViolations)}`
  );

  for (const relModule of EXPECTED_B7_NEW_MODULES) {
    const absPath = path.join(REPO_ROOT, relModule);
    assert.equal(fs.existsSync(absPath), true, `Expected Round B7 module to exist: ${relModule}`);
  }
});

test('T(W8-B7-10)-2: Frozen contract lock (26/26 SHA-256 files) and all live Track C lazy asset packs pass validation', () => {
  assert.equal(CONTRACT_VERSION, 1);

  const contractOut = execFileSync(
    process.execPath,
    ['scripts/engineering/check-contracts.mjs'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.match(contractOut, /\[check-contracts\] PASS/);
  assert.match(contractOut, /26\/26 locked files verified/);

  const manifestPath = path.join(REPO_ROOT, 'src/content/packs/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(Array.isArray(manifest.packs), true, 'manifest.packs must be an array');
  assert.ok(
    manifest.packs.length >= 100,
    `Expected at least 100 lazy packs in manifest.json, got ${manifest.packs.length}`
  );

  const registry = createPackRegistry();
  const meta = registry.getManifestMeta();
  assert.equal(meta.contractVersion, 1);
  assert.equal(
    meta.packCount,
    manifest.packs.length,
    `Expected ${manifest.packs.length} registered lazy packs matching manifest.json, got ${meta.packCount}`
  );
  for (const pack of manifest.packs) {
    assert.equal(
      registry.has(pack.packId),
      true,
      `Pack "${pack.packId}" from manifest.json must be registered in PackRegistry`
    );
  }
});

test('T(W8-B7-10)-3: Static module dependency graph has 0 static circular SCCs and 0 unresolved imports', () => {
  const inventory = scanModules({ root: REPO_ROOT });
  assert.equal(
    inventory.summary.circularStaticSccCount,
    0,
    `Expected 0 static circular SCCs, got ${JSON.stringify(inventory.circularDependencies.static)}`
  );
  assert.equal(
    inventory.summary.unresolvedImportCount,
    0,
    `Expected 0 unresolved imports, got ${JSON.stringify(inventory.unresolvedImports)}`
  );

  for (const relModule of EXPECTED_B7_NEW_MODULES) {
    assert.ok(
      inventory.modules[relModule],
      `Expected scan-modules inventory to index ${relModule}`
    );
  }
  assert.deepEqual(
    inventory.modules['src/world/HubSitePlanCollisionGeometry.js'].staticImports,
    [],
    'HubSitePlanCollisionGeometry.js must keep 0 internal module imports'
  );
});

test('T(W8-B7-10)-4: Every modified/new Round B7 file passes strict check-copy-and-ip (0 errors, 0 warnings) and validateTextHygiene', () => {
  const entries = readGitPorcelainEntries();
  const candidatePaths = new Set(entries.map((e) => e.path));
  for (const rel of EXPECTED_B7_NEW_MODULES) {
    candidatePaths.add(rel);
  }
  candidatePaths.add('tests/wp/W8-B7-10/full-round-b7-gates-and-hygiene.test.js');

  const existingPaths = [...candidatePaths].filter((rel) =>
    fs.existsSync(path.join(REPO_ROOT, rel))
  );
  const jsFiles = existingPaths.filter((p) => p.endsWith('.js'));
  const textFiles = existingPaths.filter((p) => p.endsWith('.js') || p.endsWith('.md'));

  assert.ok(jsFiles.length >= EXPECTED_B7_NEW_MODULES.length);

  const rawCopyJson = execFileSync(
    process.execPath,
    ['scripts/engineering/check-copy-and-ip.mjs', '--strict', '--json', ...jsFiles],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  const copyReport = JSON.parse(rawCopyJson);
  assert.equal(
    copyReport.errorCount,
    0,
    `Copy/IP errors detected: ${JSON.stringify(copyReport.issues)}`
  );
  assert.equal(
    copyReport.warnCount,
    0,
    `Copy/IP strict warnings detected: ${JSON.stringify(copyReport.issues)}`
  );

  const emojiRegex = /\p{Extended_Pictographic}/u;
  for (const rel of textFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene failure in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
    assert.equal(emojiRegex.test(content), false, `Prohibited Unicode emoji in ${rel}`);
    assert.equal(
      content.includes(' \u00b7 '),
      false,
      `Prohibited spaced middle-dot in ${rel}`
    );
  }
});

test('T(W8-B7-10)-5: Cross-package ESM integration smoke check across W8-B7-01..09 public APIs', async () => {
  const [
    fixedPlans,
    obbGeom,
    presenceMod,
    furnishMod,
    huntingMod,
    combatMod,
    deepwellMod,
    warfrontMod,
  ] = await Promise.all([
    import('../../../src/world/FixedHubSitePlans.js'),
    import('../../../src/world/HubSitePlanCollisionGeometry.js'),
    import('../../../src/network/SharedHubPresenceChannel.js'),
    import('../../../src/systems/InteriorFurnishingAndFurnitureInteraction.js'),
    import('../../../src/domain/hunting/index.js'),
    import('../../../src/domain/combat/index.js'),
    import('../../../src/domain/deepwell/index.js'),
    import('../../../src/domain/worldevents/index.js'),
  ]);

  assert.equal(fixedPlans.FIXED_HUB_IDS.length, 5);
  assert.equal(typeof fixedPlans.resolveWorldFixedHubSitePlan, 'function');
  assert.equal(typeof obbGeom.obbEdgeDistance2D, 'function');
  assert.equal(typeof presenceMod.SharedHubPresenceChannel, 'function');
  assert.equal(typeof furnishMod.InteriorFurnishingAndFurnitureInteraction, 'function');
  assert.equal(typeof huntingMod.ApexMonsterEcologyService, 'function');
  assert.equal(typeof huntingMod.MonsterPartForgingService, 'function');
  assert.equal(typeof combatMod.CrystalSkillModificationService, 'function');
  assert.equal(combatMod.CLASS_ULTIMATE_SKILLS_22.length, 22);
  assert.equal(typeof deepwellMod.HundredFloorDeepwellService, 'function');
  assert.equal(deepwellMod.DEEPWELL_TOTAL_FLOORS, 100);
  assert.equal(typeof warfrontMod.WarfrontAndCalamityDirector, 'function');
});
