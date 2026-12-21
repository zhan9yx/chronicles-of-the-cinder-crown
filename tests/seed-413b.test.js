import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  PINNED_ENGINE,
  parseExportPresetsFile,
  parseGdextensionFile,
} from '../scripts/export/lib/platform-manifest.mjs';
import {
  DEFAULT_FIXTURE_PATH,
  stage,
  stageAllDesktopTargets,
} from '../scripts/engineering/stage-seed-desktop.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('godot/seed_gdext.gdextension pins compatibility_minimum 4.7, gdext_rust_init, and all 6 desktop libraries', () => {
  const txt = fs.readFileSync(path.join(REPO_ROOT, 'godot/seed_gdext.gdextension'), 'utf8');
  const parsed = parseGdextensionFile(txt);
  assert.equal(parsed.configuration.entry_symbol, 'gdext_rust_init');
  assert.equal(parsed.configuration.compatibility_minimum, '4.7');

  for (const key of [
    'windows.debug.x86_64',
    'windows.release.x86_64',
    'linux.debug.x86_64',
    'linux.release.x86_64',
    'macos.debug',
    'macos.release',
  ]) {
    assert.ok(parsed.libraries[key], `Missing library key ${key}`);
  }
});

test('godot/export_presets.cfg defines Windows Desktop, Linux/X11, and macOS with desktop_main.tscn and signing disabled', () => {
  const txt = fs.readFileSync(path.join(REPO_ROOT, 'godot/export_presets.cfg'), 'utf8');
  const presets = parseExportPresetsFile(txt);
  assert.equal(presets.length, 3);

  const byName = new Map(presets.map((p) => [p.meta.name, p]));
  for (const [name, expectedArch] of [
    ['Windows Desktop', 'x86_64'],
    ['Linux/X11', 'x86_64'],
    ['macOS', 'arm64'],
  ]) {
    const p = byName.get(name);
    assert.ok(p, `Missing preset ${name}`);
    assert.equal(p.meta.runnable, true);
    assert.equal(p.options['binary_format/architecture'], expectedArch);
    assert.equal(p.options['application/run/main_scene'], PINNED_ENGINE.mainScene);
    assert.equal(p.options['codesign/enable'], false);
    assert.ok(p.meta.exclude_filter.includes('.git/*'));
    assert.ok(p.meta.exclude_filter.includes('node_modules/*'));
    assert.ok(p.meta.exclude_filter.includes('target/*'));
  }
});

test('stage() succeeds across Windows x86_64, Linux x86_64, and macOS arm64 and flags missing binaries honestly', () => {
  for (const [plat, arch, triple, lib] of [
    ['windows', 'x86_64', 'x86_64-pc-windows-msvc', 'seed_gdext.dll'],
    ['linux', 'x86_64', 'x86_64-unknown-linux-gnu', 'libseed_gdext.so'],
    ['macos', 'arm64', 'aarch64-apple-darwin', 'libseed_gdext.dylib'],
  ]) {
    const res = stage(plat, arch, 'release');
    assert.equal(res.ok, true, `${plat}/${arch} errors: ${res.errors.join('; ')}`);
    assert.equal(res.manifest.rustTriple, triple);
    assert.equal(res.manifest.libraryName, lib);
    assert.equal(res.manifest.relocatedOutsideTarget, true);
    assert.equal(res.manifest.signingEnabled, false);
    if (!res.manifest.binaryPresent) {
      assert.equal(res.manifest.readyForDistribution, false);
      assert.equal(res.manifest.missingBinaries.length, 1);
    }
  }
});

test('stage() rejects unknown platform, mismatched architecture, and invalid profile', () => {
  assert.throws(() => stage('freebsd', 'x86_64', 'release'), /Unsupported desktop platform/);
  assert.throws(() => stage('macos', 'x86_64', 'release'), /Unsupported architecture/);
  assert.throws(() => stage('linux', 'x86_64', 'nightly'), /Unsupported build profile/);
});

test('413b.json fixture exists and matches deterministic stageAllDesktopTargets output', () => {
  assert.ok(fs.existsSync(DEFAULT_FIXTURE_PATH), 'rust/seed_core/fixtures/native/413b.json must exist');
  const data = JSON.parse(fs.readFileSync(DEFAULT_FIXTURE_PATH, 'utf8'));
  assert.equal(data.ticket, '413B');
  assert.equal(data.configParityOk, true);
  assert.equal(data.targets.length, 3);

  // Clean-tree parity against committed baseline fixture (independent of local rust/target builds)
  const cleanRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-413b-clean-'));
  try {
    const cleanRun = stageAllDesktopTargets({ write: false, binaryRoot: cleanRoot });
    assert.equal(cleanRun.ok, true);
    assert.equal(cleanRun.fixture.sha256, data.sha256);
  } finally {
    fs.rmSync(cleanRoot, { recursive: true, force: true });
  }

  // Live host run must also be deterministic and honestly reflect built local binaries
  const liveRunA = stageAllDesktopTargets({ write: false });
  const liveRunB = stageAllDesktopTargets({ write: false });
  assert.equal(liveRunA.ok, true);
  assert.equal(liveRunA.fixture.configParityOk, true);
  assert.equal(liveRunA.fixture.sha256, liveRunB.fixture.sha256);
});
