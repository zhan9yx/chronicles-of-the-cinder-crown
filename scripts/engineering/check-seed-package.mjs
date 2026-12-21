#!/usr/bin/env node
/**
 * Ticket 414B: Desktop Release Package Dependency & Integrity Verifier.
 * Exports verify_package(stage, root, abi, manifest) (and verifyPackage) plus CLI.
 * Walks res:// dependencies from root entry, checks broken links, exact case sensitivity,
 * disabled/dev packs, accidental debug entrypoints, dynamic library / ABI parity,
 * licenses, locales, SHA-256 checksums, and delta upgrade/rollback tables.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  PINNED_ENGINE,
  parseGdextensionFile,
  sha256Hex,
} from '../export/lib/platform-manifest.mjs';
import {
  buildChunkTable,
  buildDeltaAndRollbackTables,
  checkContentIntegrity,
  sha256Buffer,
} from './check-content-integrity.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DEFAULT_FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/414b.json');
const GDEXTENSION_PATH = path.join(REPO_ROOT, 'godot/seed_gdext.gdextension');
const STAGE_413B_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/413b.json');

const DEBUG_ENTRYPOINT_RE = /(?:spike_main|physics_yard|headless_.*check|wp_\d+|live_\d+|debug_menu)/i;
const RES_REF_RE = /res:\/\/[A-Za-z0-9_./\-]+/g;

function normalizeResPath(resPath) {
  const s = String(resPath || '').trim();
  return s.startsWith('res://') ? s : `res://${s.replace(/^\/+/, '')}`;
}

/**
 * Walks an in-memory staged file map `{ "res://...": { content, sha256 } }`
 * starting from `root` (e.g. `res://scenes/desktop_main.tscn`), verifying:
 * - broken `res://` links
 * - exact case-sensitivity matches (critical on Linux)
 * - accidental debug entrypoints or disabled packs
 * - dynamic library presence & gdext ABI match
 * - license and locale table coverage
 * - SHA-256 checksum integrity
 * - delta upgrade & rollback chunk tables
 */
export function verify_package(stage, root, abi, manifest) {
  const errors = [];
  const warnings = [];
  const rootRes = normalizeResPath(root || PINNED_ENGINE.mainScene);

  if (!stage || typeof stage !== 'object') {
    return { ok: false, errors: ['Stage descriptor must be an object'], warnings };
  }

  const filesMap = stage.files && typeof stage.files === 'object' ? stage.files : {};
  const exactPaths = new Set(Object.keys(filesMap));
  const lowerToExact = new Map();
  for (const p of exactPaths) {
    lowerToExact.set(p.toLowerCase(), p);
  }

  // 1. Check root entrypoint is NOT a debug/spike entrypoint
  if (DEBUG_ENTRYPOINT_RE.test(rootRes)) {
    errors.push(`Accidental debug/spike root entrypoint detected: ${rootRes}`);
  }
  if (!exactPaths.has(rootRes)) {
    const ciMatch = lowerToExact.get(rootRes.toLowerCase());
    if (ciMatch) {
      errors.push(`Case-sensitivity mismatch for root entry: referenced "${rootRes}", found "${ciMatch}"`);
    } else {
      errors.push(`Broken root entry link: missing "${rootRes}"`);
    }
  }

  // 2. Walk res:// dependency graph from root
  const visited = new Set();
  const queue = exactPaths.has(rootRes) ? [rootRes] : [];
  while (queue.length > 0) {
    const current = queue.shift();
    if (visited.has(current)) continue;
    visited.add(current);

    const record = filesMap[current];
    if (!record) continue;

    // Verify SHA-256 checksum if provided
    if (record.sha256 != null) {
      const buf = Buffer.isBuffer(record.content)
        ? record.content
        : Buffer.from(String(record.content ?? ''), 'utf8');
      const actualSha = sha256Buffer(buf);
      if (actualSha !== record.sha256) {
        errors.push(`Checksum corruption on ${current}: expected ${record.sha256}, got ${actualSha}`);
      }
    }

    const text = Buffer.isBuffer(record.content)
      ? record.content.toString('utf8')
      : String(record.content ?? '');
    const refs = new Set();
    let match;
    RES_REF_RE.lastIndex = 0;
    while ((match = RES_REF_RE.exec(text)) !== null) {
      refs.add(match[0]);
    }
    if (Array.isArray(record.dependencies)) {
      for (const dep of record.dependencies) refs.add(normalizeResPath(dep));
    }

    for (const ref of refs) {
      if (DEBUG_ENTRYPOINT_RE.test(ref)) {
        errors.push(`Accidental debug/test reference from ${current}: ${ref}`);
      }
      if (exactPaths.has(ref)) {
        if (!visited.has(ref)) queue.push(ref);
      } else {
        const ciMatch = lowerToExact.get(ref.toLowerCase());
        if (ciMatch) {
          errors.push(`Case-sensitivity mismatch from ${current}: referenced "${ref}", actual "${ciMatch}"`);
        } else {
          errors.push(`Broken res:// link from ${current}: missing "${ref}"`);
        }
      }
    }
  }

  // 3. Check disabled / dev packs not enabled in manifest
  const disabledPacks = new Set(Array.isArray(stage.disabledPacks) ? stage.disabledPacks : []);
  const enabledPacks = Array.isArray(manifest?.enabledPacks) ? manifest.enabledPacks : [];
  for (const packId of enabledPacks) {
    if (disabledPacks.has(packId)) {
      errors.push(`Disabled pack accidentally enabled in release package: ${packId}`);
    }
    if (/(?:debug|test_only|dev_fixture)/i.test(packId)) {
      errors.push(`Dev/test pack accidentally enabled in release package: ${packId}`);
    }
  }

  // 4. Verify dynamic library & ABI parity
  const expectedAbi = abi || PINNED_ENGINE.gdextAbi;
  const stageAbi = stage.abi || manifest?.engine?.gdextAbi || null;
  if (stageAbi !== expectedAbi) {
    errors.push(`GDExtension ABI mismatch: expected "${expectedAbi}", got "${String(stageAbi)}"`);
  }
  const requiredLibs = Array.isArray(stage.requiredLibraries)
    ? stage.requiredLibraries
    : manifest?.stagedLibraryPath
      ? [normalizeResPath(manifest.stagedLibraryPath)]
      : [];
  if (requiredLibs.length === 0) {
    errors.push('No dynamic library declared for desktop package');
  }
  for (const libPath of requiredLibs) {
    const normLib = normalizeResPath(libPath);
    if (!exactPaths.has(normLib)) {
      errors.push(`Missing required dynamic library in staged package: ${normLib}`);
    }
  }

  // 5. Verify license & locale coverage
  const licenses = Array.isArray(stage.licenses) ? stage.licenses : [];
  if (licenses.length === 0) {
    errors.push('Missing license notice files in staged package');
  } else {
    for (const lic of licenses) {
      const normLic = normalizeResPath(lic);
      if (!exactPaths.has(normLic)) {
        errors.push(`Missing declared license file: ${normLic}`);
      }
    }
  }

  const locales = Array.isArray(stage.locales) ? stage.locales : [];
  if (locales.length === 0) {
    errors.push('Missing locale/language tables in staged package');
  }

  // 6. Build deterministic chunking + delta upgrade & rollback tables
  const chunkItems = [...exactPaths].map((p) => {
    const rec = filesMap[p];
    const buf = Buffer.isBuffer(rec?.content)
      ? rec.content
      : Buffer.from(String(rec?.content ?? ''), 'utf8');
    return {
      id: p,
      sizeBytes: buf.byteLength,
      sha256: sha256Buffer(buf),
    };
  });
  const currentChunks = buildChunkTable(chunkItems, 4);
  const previousChunks = Array.isArray(stage.previousChunks) ? stage.previousChunks : [];
  const { deltaUpgradeTable, rollbackTable } = buildDeltaAndRollbackTables(previousChunks, currentChunks);

  return {
    ok: errors.length === 0,
    root: rootRes,
    abi: stageAbi,
    visitedCount: visited.size,
    totalFiles: exactPaths.size,
    chunkCount: currentChunks.length,
    chunks: currentChunks,
    deltaUpgradeTable,
    rollbackTable,
    errors,
    warnings,
  };
}

export const verifyPackage = verify_package;

function makeFileEntry(content, dependencies = []) {
  const buf = Buffer.from(String(content), 'utf8');
  return {
    content,
    dependencies,
    sha256: sha256Buffer(buf),
  };
}

/**
 * Builds a clean-room synthetic staged package for a given platform manifest (from 413b.json)
 * to exercise dependency traversal, delta upgrade/rollback generation, and negative fault injection.
 */
export function buildCleanRoomStageSample(targetManifest) {
  const stagedLib = normalizeResPath(targetManifest.stagedLibraryPath);
  const files = {
    'res://scenes/desktop_main.tscn': makeFileEntry(
      '[gd_scene format=3]\n[ext_resource type="Script" path="res://scripts/desktop_main.gd" id="1"]\n',
      ['res://scripts/desktop_main.gd', 'res://data/locales/en_zh.json']
    ),
    'res://scripts/desktop_main.gd': makeFileEntry(
      'extends Node\nconst SERVICES = "res://scripts/desktop_services.gd"\n',
      ['res://scripts/desktop_services.gd']
    ),
    'res://scripts/desktop_services.gd': makeFileEntry(
      'extends Node\nconst SEM = "res://data/semantic_material_table.json"\n',
      ['res://data/semantic_material_table.json']
    ),
    'res://data/semantic_material_table.json': makeFileEntry('{"schemaVersion":1,"materials":32}'),
    'res://data/locales/en_zh.json': makeFileEntry('{"en":"The Seed","zh":"火种"}'),
    'res://licenses/LICENSE_SRD51_CC_BY_4.md': makeFileEntry('CC-BY-4.0 SRD 5.1 attribution'),
    [stagedLib]: makeFileEntry(`BINARY_PLACEHOLDER:${targetManifest.libraryName}:${targetManifest.rustTriple}`),
  };

  return {
    abi: PINNED_ENGINE.gdextAbi,
    requiredLibraries: [stagedLib],
    licenses: ['res://licenses/LICENSE_SRD51_CC_BY_4.md'],
    locales: ['en', 'zh-CN'],
    disabledPacks: ['pack_disabled_legacy_38'],
    files,
  };
}

export function runPackageVerificationSuite(options = {}) {
  const outPath = options.outPath ? path.resolve(options.outPath) : DEFAULT_FIXTURE_PATH;
  const gdext = parseGdextensionFile(fs.readFileSync(GDEXTENSION_PATH, 'utf8'));
  const stage413b = JSON.parse(fs.readFileSync(STAGE_413B_PATH, 'utf8'));
  const contentRes = checkContentIntegrity();

  const platformVerifications = [];
  for (const target of stage413b.targets) {
    const cleanStage = buildCleanRoomStageSample(target);
    const verified = verify_package(
      cleanStage,
      PINNED_ENGINE.mainScene,
      PINNED_ENGINE.gdextAbi,
      {
        engine: target.engine,
        stagedLibraryPath: target.stagedLibraryPath,
        enabledPacks: ['pack_c9_world_event_and_estate_blueprints'],
      }
    );
    platformVerifications.push({
      platform: target.platform,
      arch: target.arch,
      ok: verified.ok,
      visitedCount: verified.visitedCount,
      chunkCount: verified.chunkCount,
      deltaUpgradeCount: verified.deltaUpgradeTable.length,
      rollbackCount: verified.rollbackTable.length,
      errors: verified.errors,
    });
  }

  // Negative fault-injection proofs (must ALL reject!)
  const linuxTarget = stage413b.targets.find((t) => t.platform === 'linux') || stage413b.targets[0];
  const baseManifest = {
    engine: linuxTarget.engine,
    stagedLibraryPath: linuxTarget.stagedLibraryPath,
    enabledPacks: ['pack_c9_world_event_and_estate_blueprints'],
  };

  const missingLibStage = buildCleanRoomStageSample(linuxTarget);
  delete missingLibStage.files[normalizeResPath(linuxTarget.stagedLibraryPath)];
  const missingLibRes = verify_package(missingLibStage, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, baseManifest);

  const brokenLinkStage = buildCleanRoomStageSample(linuxTarget);
  delete brokenLinkStage.files['res://scripts/desktop_services.gd'];
  const brokenLinkRes = verify_package(brokenLinkStage, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, baseManifest);

  const caseMismatchStage = buildCleanRoomStageSample(linuxTarget);
  caseMismatchStage.files['res://scripts/Desktop_Services.gd'] = caseMismatchStage.files['res://scripts/desktop_services.gd'];
  delete caseMismatchStage.files['res://scripts/desktop_services.gd'];
  const caseMismatchRes = verify_package(caseMismatchStage, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, baseManifest);

  const debugEntryStage = buildCleanRoomStageSample(linuxTarget);
  const debugEntryRes = verify_package(debugEntryStage, 'res://scenes/spike_main.tscn', PINNED_ENGINE.gdextAbi, baseManifest);

  const corruptChecksumStage = buildCleanRoomStageSample(linuxTarget);
  corruptChecksumStage.files['res://data/semantic_material_table.json'].sha256 = '0'.repeat(64);
  const corruptChecksumRes = verify_package(corruptChecksumStage, PINNED_ENGINE.mainScene, PINNED_ENGINE.gdextAbi, baseManifest);

  const fixtureWithoutHash = {
    ticket: '414B',
    module: 'package_integrity_414b',
    baseline_sha: '1564dc39426ed35417f3d57844c17180fd47a985',
    generatedAt: '2026-12-18',
    gdextEntrySymbol: gdext.configuration.entry_symbol,
    gdextCompatibilityMinimum: gdext.configuration.compatibility_minimum,
    contentIntegrity: {
      ok: contentRes.ok,
      packCount: contentRes.packCount,
      checkedCount: contentRes.checkedCount,
      chunkCount: contentRes.chunkCount,
      integritySha256: contentRes.integritySha256,
    },
    platformCleanRoomVerifications: platformVerifications,
    negativeGuards: {
      missingDynamicLibRejected: !missingLibRes.ok,
      brokenResLinkRejected: !brokenLinkRes.ok,
      caseMismatchRejected: !caseMismatchRes.ok,
      debugEntryRejected: !debugEntryRes.ok,
      checksumCorruptionRejected: !corruptChecksumRes.ok,
    },
  };

  const fixture = {
    ...fixtureWithoutHash,
    sha256: sha256Hex(JSON.stringify(fixtureWithoutHash)),
  };

  if (options.write !== false) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  }

  const allPassed =
    contentRes.ok &&
    platformVerifications.every((p) => p.ok) &&
    Object.values(fixture.negativeGuards).every(Boolean);

  return { ok: allPassed, outPath, fixture };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const res = runPackageVerificationSuite();
  console.log(
    JSON.stringify({
      ok: res.ok,
      outPath: res.outPath,
      platformsVerified: res.fixture.platformCleanRoomVerifications.length,
      contentPacksChecked: res.fixture.contentIntegrity.packCount,
      negativeGuards: res.fixture.negativeGuards,
      sha256: res.fixture.sha256,
    })
  );
  if (!res.ok) process.exit(1);
}
