#!/usr/bin/env node
/**
 * Ticket 413B: Desktop Staging & Packaging Parity Verifier.
 * Exports stage(platform, arch, profile) and stageAllDesktopTargets() to assemble
 * deterministic desktop staging manifests for Windows x86_64, Linux x86_64, and
 * macOS arm64, verifying seed_gdext.gdextension and export_presets.cfg parity
 * while flagging missing native binaries honestly without faking presence.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  PINNED_ENGINE,
  PLATFORM_TARGETS,
  buildPlatformManifest,
  parseExportPresetsFile,
  parseGdextensionFile,
  sha256Hex,
} from '../export/lib/platform-manifest.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DEFAULT_FIXTURE_PATH = path.join(REPO_ROOT, 'rust/seed_core/fixtures/native/413b.json');
const GDEXTENSION_PATH = path.join(REPO_ROOT, 'godot/seed_gdext.gdextension');
const EXPORT_PRESETS_PATH = path.join(REPO_ROOT, 'godot/export_presets.cfg');

function inspectNativeBinary(target, profile, binaryRoot = REPO_ROOT) {
  const relPath = `rust/target/${profile}/${target.libraryName}`;
  const absPath = path.join(binaryRoot, relPath);
  if (!fs.existsSync(absPath)) {
    return {
      exists: false,
      path: relPath,
      sha256: null,
    };
  }
  const buf = fs.readFileSync(absPath);
  return {
    exists: true,
    path: relPath,
    sha256: sha256Hex(buf),
  };
}

/**
 * Stages and validates a single desktop target `(platform, arch, profile)`.
 */
export function stage(platform, arch, profile, options = {}) {
  const gdextContent = fs.readFileSync(options.gdextensionPath || GDEXTENSION_PATH, 'utf8');
  const presetsContent = fs.readFileSync(options.exportPresetsPath || EXPORT_PRESETS_PATH, 'utf8');
  const gdextConfig = parseGdextensionFile(gdextContent);
  const presets = parseExportPresetsFile(presetsContent);

  const normPlatform = String(platform || '').trim().toLowerCase();
  const normProfile = String(profile || '').trim().toLowerCase();
  const target = PLATFORM_TARGETS[normPlatform];
  const binaryRoot = options.binaryRoot || REPO_ROOT;
  const binaryCheck = target
    ? inspectNativeBinary(target, normProfile, binaryRoot)
    : { exists: false, path: null, sha256: null };

  const manifest = buildPlatformManifest({
    platform,
    arch,
    profile,
    gdextConfig,
    presets,
    binaryCheck,
  });

  const errors = [];
  if (gdextConfig.configuration.entry_symbol !== PINNED_ENGINE.entrySymbol) {
    errors.push(`entry_symbol mismatch: got "${String(gdextConfig.configuration.entry_symbol)}"`);
  }
  if (gdextConfig.configuration.compatibility_minimum !== PINNED_ENGINE.compatibilityMinimum) {
    errors.push(
      `compatibility_minimum mismatch: got "${String(gdextConfig.configuration.compatibility_minimum)}"`
    );
  }
  if (!manifest.devLibraryPath || !manifest.devLibraryPath.endsWith(manifest.libraryName)) {
    errors.push(`Missing or mismatched gdextension library entry for ${manifest.gdextKey}`);
  }
  if (manifest.mainScene !== PINNED_ENGINE.mainScene) {
    errors.push(
      `Preset "${manifest.presetName}" main_scene mismatch: expected "${PINNED_ENGINE.mainScene}", got "${String(manifest.mainScene)}"`
    );
  }
  if (manifest.signingEnabled || manifest.notarizationEnabled) {
    errors.push(`Preset "${manifest.presetName}" must leave signing/notarization disabled in repo`);
  }
  for (const requiredExcl of ['.git/*', 'node_modules/*', 'target/*']) {
    if (!manifest.excludeFilter.includes(requiredExcl)) {
      errors.push(`Preset "${manifest.presetName}" missing exclude_filter token "${requiredExcl}"`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    manifest,
  };
}

/**
 * Stages all 3 canonical desktop targets (Windows x86_64, Linux x86_64, macOS arm64)
 * and writes rust/seed_core/fixtures/native/413b.json.
 */
export function stageAllDesktopTargets(options = {}) {
  const outPath = options.outPath ? path.resolve(options.outPath) : DEFAULT_FIXTURE_PATH;
  const profile = options.profile || 'release';
  const specs = [
    ['windows', 'x86_64', profile],
    ['linux', 'x86_64', profile],
    ['macos', 'arm64', profile],
  ];

  const results = [];
  const allErrors = [];
  for (const [plat, arch, prof] of specs) {
    const res = stage(plat, arch, prof, options);
    results.push(res.manifest);
    for (const err of res.errors) allErrors.push(`${plat}/${arch}: ${err}`);
  }

  const fixtureWithoutHash = {
    ticket: '413B',
    module: 'desktop_packaging_413b',
    baseline_sha: '1564dc39426ed35417f3d57844c17180fd47a985',
    generatedAt: '2026-12-18',
    engine: { ...PINNED_ENGINE },
    configParityOk: allErrors.length === 0,
    errors: allErrors,
    targets: results,
    missingNativeBinaries: results.flatMap((m) => m.missingBinaries),
  };

  const fixture = {
    ...fixtureWithoutHash,
    sha256: sha256Hex(JSON.stringify(fixtureWithoutHash)),
  };

  if (options.write !== false) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  }

  return {
    ok: allErrors.length === 0,
    outPath,
    fixture,
  };
}

function parseCliArgs(argv) {
  const args = { platform: null, arch: null, profile: 'release', out: null };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--platform' && i + 1 < argv.length) {
      args.platform = argv[i + 1];
      i += 1;
    } else if (a === '--arch' && i + 1 < argv.length) {
      args.arch = argv[i + 1];
      i += 1;
    } else if (a === '--profile' && i + 1 < argv.length) {
      args.profile = argv[i + 1];
      i += 1;
    } else if (a === '--out' && i + 1 < argv.length) {
      args.out = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.platform && args.arch) {
    const res = stage(args.platform, args.arch, args.profile);
    console.log(JSON.stringify(res));
    if (!res.ok) process.exit(1);
  } else {
    const res = stageAllDesktopTargets({
      profile: args.profile,
      outPath: args.out || DEFAULT_FIXTURE_PATH,
    });
    console.log(
      JSON.stringify({
        ok: res.ok,
        outPath: res.outPath,
        targets: res.fixture.targets.map((t) => `${t.platform}-${t.arch}`),
        missingNativeBinariesCount: res.fixture.missingNativeBinaries.length,
        sha256: res.fixture.sha256,
      })
    );
    if (!res.ok) process.exit(1);
  }
}
