/**
 * Ticket 413B: Pure Node ESM desktop platform manifest builder & config parser.
 * Pins Godot 4.7.2, Jolt Physics, gdext ABI, Rust target triples, expected
 * dynamic library names, and deterministic SHA-256 layout.
 */

import crypto from 'node:crypto';

export const PINNED_ENGINE = Object.freeze({
  godotVersion: '4.7.2',
  compatibilityMinimum: '4.7',
  physicsEngine: 'Jolt Physics',
  gdextCrateVersion: '0.5',
  gdextAbi: 'godot-rust-0.5-api-4-7',
  entrySymbol: 'gdext_rust_init',
  mainScene: 'res://scenes/desktop_main.tscn',
});

export const SUPPORTED_PROFILES = Object.freeze(['debug', 'release']);

export const PLATFORM_TARGETS = Object.freeze({
  windows: Object.freeze({
    platform: 'windows',
    arch: 'x86_64',
    rustTriple: 'x86_64-pc-windows-msvc',
    presetName: 'Windows Desktop',
    libraryName: 'seed_gdext.dll',
    gdextKeys: Object.freeze({
      debug: 'windows.debug.x86_64',
      release: 'windows.release.x86_64',
    }),
    stagedRelativePath: 'bin/windows-x86_64/seed_gdext.dll',
    executableName: 'the_seed.exe',
  }),
  linux: Object.freeze({
    platform: 'linux',
    arch: 'x86_64',
    rustTriple: 'x86_64-unknown-linux-gnu',
    presetName: 'Linux/X11',
    libraryName: 'libseed_gdext.so',
    gdextKeys: Object.freeze({
      debug: 'linux.debug.x86_64',
      release: 'linux.release.x86_64',
    }),
    stagedRelativePath: 'bin/linux-x86_64/libseed_gdext.so',
    executableName: 'the_seed.x86_64',
  }),
  macos: Object.freeze({
    platform: 'macos',
    arch: 'arm64',
    rustTriple: 'aarch64-apple-darwin',
    presetName: 'macOS',
    libraryName: 'libseed_gdext.dylib',
    gdextKeys: Object.freeze({
      debug: 'macos.debug',
      release: 'macos.release',
    }),
    stagedRelativePath: 'bin/macos-arm64/libseed_gdext.dylib',
    executableName: 'TheSeed.dmg',
  }),
});

export function sha256Hex(input) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function unquote(val) {
  const s = val.trim();
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) {
    return s.slice(1, -1);
  }
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+$/.test(s)) return Number(s);
  return s;
}

export function parseGdextensionFile(content) {
  const configuration = {};
  const libraries = {};
  let section = null;
  for (const rawLine of String(content || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    if (line.startsWith('[') && line.endsWith(']')) {
      section = line.slice(1, -1).trim();
      continue;
    }
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    const val = unquote(line.slice(eq + 1));
    if (section === 'configuration') configuration[key] = val;
    else if (section === 'libraries') libraries[key] = val;
  }
  return { configuration, libraries };
}

export function parseExportPresetsFile(content) {
  const presets = new Map();
  let curPresetId = null;
  let inOptions = false;

  for (const rawLine of String(content || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    const secMatch = line.match(/^\[preset\.(\d+)(\.options)?\]$/);
    if (secMatch) {
      curPresetId = secMatch[1];
      inOptions = Boolean(secMatch[2]);
      if (!presets.has(curPresetId)) {
        presets.set(curPresetId, { id: Number(curPresetId), meta: {}, options: {} });
      }
      continue;
    }
    if (curPresetId === null) continue;
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    const val = unquote(line.slice(eq + 1));
    const rec = presets.get(curPresetId);
    if (inOptions) rec.options[key] = val;
    else rec.meta[key] = val;
  }

  return [...presets.values()].sort((a, b) => a.id - b.id);
}

export function buildPlatformManifest({
  platform,
  arch,
  profile,
  gdextConfig,
  presets,
  binaryCheck,
}) {
  const normPlatform = String(platform || '').trim().toLowerCase();
  const normArch = String(arch || '').trim().toLowerCase();
  const normProfile = String(profile || '').trim().toLowerCase();

  const target = PLATFORM_TARGETS[normPlatform];
  if (!target) {
    throw new Error(`Unsupported desktop platform: "${String(platform)}"`);
  }
  if (normArch !== target.arch) {
    throw new Error(
      `Unsupported architecture "${String(arch)}" for ${normPlatform}; expected "${target.arch}"`
    );
  }
  if (!SUPPORTED_PROFILES.includes(normProfile)) {
    throw new Error(
      `Unsupported build profile "${String(profile)}"; expected one of ${SUPPORTED_PROFILES.join(', ')}`
    );
  }

  const gdextKey = target.gdextKeys[normProfile];
  const devLibraryPath = gdextConfig?.libraries?.[gdextKey] || null;
  const preset = (presets || []).find((p) => p?.meta?.name === target.presetName) || null;

  const manifestWithoutHash = {
    engine: { ...PINNED_ENGINE },
    platform: target.platform,
    arch: target.arch,
    profile: normProfile,
    rustTriple: target.rustTriple,
    presetName: target.presetName,
    libraryName: target.libraryName,
    gdextKey,
    devLibraryPath,
    stagedLibraryPath: `res://${target.stagedRelativePath}`,
    relocatedOutsideTarget: !`res://${target.stagedRelativePath}`.includes('rust/target'),
    executableName: target.executableName,
    mainScene: preset?.options?.['application/run/main_scene'] || null,
    excludeFilter: preset?.meta?.exclude_filter || '',
    signingEnabled: Boolean(preset?.options?.['codesign/enable']),
    notarizationEnabled: Number(preset?.options?.['notarization/notarization'] || 0) !== 0,
    binaryPresent: Boolean(binaryCheck?.exists),
    binaryPathChecked: binaryCheck?.path || null,
    binarySha256: binaryCheck?.sha256 || null,
    missingBinaries: binaryCheck?.exists ? [] : [binaryCheck?.path || target.libraryName],
    readyForDistribution: Boolean(binaryCheck?.exists),
  };

  return {
    ...manifestWithoutHash,
    manifestSha256: sha256Hex(JSON.stringify(manifestWithoutHash)),
  };
}
