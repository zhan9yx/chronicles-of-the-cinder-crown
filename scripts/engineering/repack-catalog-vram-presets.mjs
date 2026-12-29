#!/usr/bin/env node
/**
 * scripts/engineering/repack-catalog-vram-presets.mjs
 *
 * Offline deterministic RTX 4060 VRAM preset repacker for Godot 4.7 catalog textures.
 * Scans `godot/assets/catalog/**\/*.png.import` and configures ONLY `*_albedo_ao.png.import`
 * to desktop BC7/BPTC VRAM compression (`compress/mode=2`, `compress/high_quality=true`,
 * `mipmaps/generate=true`, `process/fix_alpha_border=false`), while strictly asserting
 * ZERO semantic/data maps (`*_mat_rg8_ba`, `*_ao4`, `*_coverage_emissive`, `*_mat_id`)
 * are ever switched to lossy VRAM compression.
 *
 * Usage:
 *   node scripts/engineering/repack-catalog-vram-presets.mjs --dry-run [--sample N] [--json]
 *   node scripts/engineering/repack-catalog-vram-presets.mjs --apply [--sample N] [--catalog-dir PATH]
 *   node scripts/engineering/repack-catalog-vram-presets.mjs --check [--sample N] [--json]
 *   node scripts/engineering/repack-catalog-vram-presets.mjs --help
 *
 * After running `--apply` on a desktop build checkout, run:
 *   godot --headless --path godot --import --quit
 * so Godot regenerates BC7/BPTC `.ctex` files under `godot/.godot/imported/`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');

export const TARGET_ALBEDO_PARAMS = Object.freeze({
  'compress/mode': '2',
  'compress/high_quality': 'true',
  'mipmaps/generate': 'true',
  'process/fix_alpha_border': 'false',
});

export const DATA_MAP_CHANNELS = Object.freeze([
  'mat_rg8_ba',
  'ao4',
  'coverage_emissive',
  'mat_id',
]);

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const BYTES_PER_MIB = 1048576;
const BYTES_PER_GIB = 1073741824;

export function classifyImportFile(filePath) {
  const base = path.basename(String(filePath || '')).toLowerCase();
  if (!base.endsWith('.png.import')) return 'ignored';
  if (base.endsWith('_mat_rg8_ba.png.import') || base.includes('_mat_rg8_ba.')) return 'mat_rg8_ba';
  if (base.endsWith('_ao4.png.import') || base.includes('_ao4.')) return 'ao4';
  if (base.endsWith('_coverage_emissive.png.import') || base.includes('_coverage_emissive.')) {
    return 'coverage_emissive';
  }
  if (base.endsWith('_mat_id.png.import') || base.includes('_mat_id.')) return 'mat_id';
  if (base.endsWith('_albedo_ao.png.import')) {
    // Double-guard against any composite filename containing a data-map token.
    if (
      base.includes('_mat_rg8_ba') ||
      base.includes('_ao4') ||
      base.includes('_coverage_emissive') ||
      base.includes('_mat_id')
    ) {
      return 'other';
    }
    return 'albedo_ao';
  }
  return 'other';
}

export function isDataMapChannel(channel) {
  return DATA_MAP_CHANNELS.includes(channel);
}

export function extractAssetStemFromImportName(fileName) {
  const base = path.basename(String(fileName || ''));
  const m = /^(.+?)_lod\d+_atlas_/.exec(base);
  if (m) return m[1];
  return base.replace(/_(?:albedo_ao|mat_rg8_ba|ao4|coverage_emissive|mat_id)\.png\.import$/i, '');
}

export function parseImportParams(text) {
  const lines = String(text || '').split(/\r?\n/);
  let section = '';
  const params = {};
  let vramTexture = false;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith(';')) continue;
    if (line.startsWith('[') && line.endsWith(']')) {
      section = line.slice(1, -1).trim().toLowerCase();
      continue;
    }
    if (section === 'remap' && line.includes('"vram_texture"')) {
      const idx = line.indexOf(':');
      if (idx >= 0) {
        vramTexture = line.slice(idx + 1).trim().replace(/,$/, '').toLowerCase() === 'true';
      }
    } else if (section === 'params') {
      const eq = line.indexOf('=');
      if (eq > 0) {
        const key = line.slice(0, eq).trim();
        const val = line.slice(eq + 1).trim();
        params[key] = val;
      }
    }
  }
  return { params, vramTexture };
}

export function isAlbedoPresetCompliant(params) {
  for (const [k, expected] of Object.entries(TARGET_ALBEDO_PARAMS)) {
    if (String(params[k] ?? '').trim() !== expected) return false;
  }
  return true;
}

export function rewriteAlbedoImportText(text, targetParams = TARGET_ALBEDO_PARAMS) {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const hadTrailingNewline = text.endsWith('\n');
  const lines = text.split(/\r?\n/);
  if (hadTrailingNewline && lines.length > 0 && lines[lines.length - 1] === '') {
    lines.pop();
  }

  let section = '';
  let sawParamsSection = false;
  let paramsInsertIndex = -1;
  const seenKeys = new Set();
  const out = [];

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      if (section === 'params') {
        for (const [k, v] of Object.entries(targetParams)) {
          if (!seenKeys.has(k)) {
            out.push(`${k}=${v}`);
            seenKeys.add(k);
          }
        }
      }
      section = trimmed.slice(1, -1).trim().toLowerCase();
      if (section === 'params') sawParamsSection = true;
      out.push(raw);
      continue;
    }
    if (section === 'params') {
      const eq = raw.indexOf('=');
      if (eq > 0) {
        const key = raw.slice(0, eq).trim();
        if (Object.prototype.hasOwnProperty.call(targetParams, key)) {
          out.push(`${key}=${targetParams[key]}`);
          seenKeys.add(key);
          paramsInsertIndex = out.length;
          continue;
        }
      }
    }
    out.push(raw);
    if (section === 'params') paramsInsertIndex = out.length;
  }

  if (section === 'params') {
    for (const [k, v] of Object.entries(targetParams)) {
      if (!seenKeys.has(k)) {
        out.push(`${k}=${v}`);
        seenKeys.add(k);
      }
    }
  } else if (!sawParamsSection) {
    if (out.length > 0 && out[out.length - 1] !== '') out.push('');
    out.push('[params]');
    out.push('');
    for (const [k, v] of Object.entries(targetParams)) {
      out.push(`${k}=${v}`);
    }
  } else if (paramsInsertIndex >= 0) {
    const missing = [];
    for (const [k, v] of Object.entries(targetParams)) {
      if (!seenKeys.has(k)) missing.push(`${k}=${v}`);
    }
    if (missing.length > 0) {
      out.splice(paramsInsertIndex, 0, ...missing);
    }
  }

  const nextText = out.join(eol) + (hadTrailingNewline ? eol : '');
  return { text: nextText, changed: nextText !== text };
}

export function readPngDimensions(pngPath) {
  let fd = -1;
  try {
    fd = fs.openSync(pngPath, 'r');
    const buf = Buffer.allocUnsafe(24);
    const bytesRead = fs.readSync(fd, buf, 0, 24, 0);
    if (bytesRead < 24) return null;
    if (!buf.subarray(0, 8).equals(PNG_MAGIC)) return null;
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (width <= 0 || height <= 0) return null;
    return { width, height };
  } catch {
    return null;
  } finally {
    if (fd >= 0) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore close error
      }
    }
  }
}

export function computeAlbedoPageVramEstimate(width, height) {
  const pixels = width * height;
  const rgba8NoMipBytes = pixels * 4;
  const rgba8WithMipBytes = Math.ceil(pixels * 4 * (4 / 3));
  const bc7Blocks = Math.ceil(width / 4) * Math.ceil(height / 4);
  const bc7NoMipBytes = bc7Blocks * 16;
  const bc7WithMipBytes = Math.ceil(bc7NoMipBytes * (4 / 3));
  return {
    rgba8NoMipBytes,
    rgba8WithMipBytes,
    bc7NoMipBytes,
    bc7WithMipBytes,
    savingsWithMipBytes: Math.max(0, rgba8WithMipBytes - bc7WithMipBytes),
  };
}

function hasAnyPngImport(absDir) {
  if (!absDir || !fs.existsSync(absDir)) return false;
  try {
    const entries = fs.readdirSync(absDir, { withFileTypes: true });
    for (const ent of entries) {
      if (ent.isFile() && ent.name.endsWith('.png.import')) return true;
      if (ent.isDirectory() && hasAnyPngImport(path.join(absDir, ent.name))) return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function resolveCatalogDir({ rootDir = REPO_ROOT, explicitDir = '', allowWorktreeParent = true } = {}) {
  if (explicitDir) {
    const resolved = path.resolve(explicitDir);
    return {
      dir: resolved,
      source: 'cli_arg',
      exists: fs.existsSync(resolved),
      isExternalWorktreeParent: false,
    };
  }

  const envDir = String(process.env.SEED_CATALOG_DIR || '').trim();
  if (envDir) {
    const resolved = path.resolve(envDir);
    return {
      dir: resolved,
      source: 'env',
      exists: fs.existsSync(resolved),
      isExternalWorktreeParent: false,
    };
  }

  const localCat = path.join(rootDir, 'godot/assets/catalog');
  if (hasAnyPngImport(localCat)) {
    return {
      dir: localCat,
      source: 'local',
      exists: true,
      isExternalWorktreeParent: false,
    };
  }

  if (allowWorktreeParent) {
    const dotGit = path.join(rootDir, '.git');
    try {
      if (fs.existsSync(dotGit) && fs.statSync(dotGit).isFile()) {
        const txt = fs.readFileSync(dotGit, 'utf8').trim();
        if (txt.startsWith('gitdir:')) {
          const gitDir = txt.slice(7).trim();
          const wtIdx = gitDir.indexOf('/.git/worktrees/');
          if (wtIdx > 0) {
            const mainRepo = gitDir.slice(0, wtIdx);
            const mainCat = path.join(mainRepo, 'godot/assets/catalog');
            if (hasAnyPngImport(mainCat)) {
              return {
                dir: mainCat,
                source: 'worktree_main_repo',
                exists: true,
                isExternalWorktreeParent: true,
              };
            }
          }
        }
      }
    } catch {
      // fall through
    }
  }

  return {
    dir: localCat,
    source: 'missing',
    exists: fs.existsSync(localCat),
    isExternalWorktreeParent: false,
  };
}

function listPngImportsRecursive(absDir, out = []) {
  const entries = fs.readdirSync(absDir, { withFileTypes: true });
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const ent of entries) {
    const full = path.join(absDir, ent.name);
    if (ent.isDirectory()) {
      listPngImportsRecursive(full, out);
    } else if (ent.isFile() && ent.name.endsWith('.png.import')) {
      out.push(full);
    }
  }
  return out;
}

function selectStratifiedSample(allFiles, sampleLimit) {
  if (!Number.isFinite(sampleLimit) || sampleLimit <= 0 || sampleLimit >= allFiles.length) {
    return allFiles;
  }
  const buckets = {
    albedo_ao: [],
    mat_rg8_ba: [],
    ao4: [],
    coverage_emissive: [],
    mat_id: [],
    other: [],
  };
  for (const f of allFiles) {
    const cls = classifyImportFile(f);
    if (buckets[cls]) buckets[cls].push(f);
  }
  const nonEmpty = Object.values(buckets).filter((arr) => arr.length > 0);
  if (nonEmpty.length === 0) return [];
  const selected = [];
  const perBucket = Math.max(1, Math.floor(sampleLimit / nonEmpty.length));
  for (const arr of nonEmpty) {
    const take = Math.min(arr.length, perBucket);
    const step = arr.length / take;
    for (let i = 0; i < take && selected.length < sampleLimit; i += 1) {
      selected.push(arr[Math.floor(i * step)]);
    }
  }
  selected.sort();
  return selected;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function runRepack({
  mode = 'dry-run',
  catalogDir = '',
  sample = 0,
  rootDir = REPO_ROOT,
} = {}) {
  const startedMs = Date.now();
  const resolved = resolveCatalogDir({
    rootDir,
    explicitDir: catalogDir,
    allowWorktreeParent: true,
  });

  if (!resolved.exists) {
    return {
      ok: false,
      error: `Catalog directory not found: ${resolved.dir}`,
      mode,
      catalogDir: resolved.dir,
      catalogSource: resolved.source,
    };
  }

  if (mode === 'apply' && resolved.isExternalWorktreeParent && !catalogDir) {
    return {
      ok: false,
      error:
        `Refusing --apply against external main-repo catalog (${resolved.dir}) from an isolated worktree without explicit --catalog-dir.`,
      mode,
      catalogDir: resolved.dir,
      catalogSource: resolved.source,
    };
  }

  const allImports = listPngImportsRecursive(resolved.dir);
  const targetFiles = sample > 0 ? selectStratifiedSample(allImports, sample) : allImports;

  const counts = {
    totalDiscoveredImports: allImports.length,
    scannedImports: targetFiles.length,
    albedoAo: 0,
    matRg8Ba: 0,
    ao4: 0,
    coverageEmissive: 0,
    matId: 0,
    other: 0,
    dataMapsTotal: 0,
    albedoAlreadyCompliant: 0,
    albedoAlreadyVramImported: 0,
    albedoNeedsUpdate: 0,
    albedoUpdated: 0,
    dataMapsScheduledForCompression: 0,
    dataMapsModified: 0,
    dataMapLossyViolations: 0,
    albedoPngDimensionsRead: 0,
    albedoPngDimensionsMissing: 0,
  };

  const uniqueAlbedoAssets = new Set();
  const dataMapViolations = [];
  const nonCompliantAlbedoSamples = [];

  let totalRgba8NoMipBytes = 0;
  let totalRgba8WithMipBytes = 0;
  let totalBc7WithMipBytes = 0;
  let totalSavingsWithMipBytes = 0;

  for (const impPath of targetFiles) {
    const channel = classifyImportFile(impPath);
    if (channel === 'albedo_ao') {
      counts.albedoAo += 1;
      uniqueAlbedoAssets.add(extractAssetStemFromImportName(impPath));
    } else if (channel === 'mat_rg8_ba') {
      counts.matRg8Ba += 1;
      counts.dataMapsTotal += 1;
    } else if (channel === 'ao4') {
      counts.ao4 += 1;
      counts.dataMapsTotal += 1;
    } else if (channel === 'coverage_emissive') {
      counts.coverageEmissive += 1;
      counts.dataMapsTotal += 1;
    } else if (channel === 'mat_id') {
      counts.matId += 1;
      counts.dataMapsTotal += 1;
    } else {
      counts.other += 1;
    }

    const rawText = fs.readFileSync(impPath, 'utf8');
    const { params, vramTexture } = parseImportParams(rawText);

    if (isDataMapChannel(channel)) {
      const modeVal = Number.parseInt(String(params['compress/mode'] ?? '0'), 10);
      if (modeVal !== 0) {
        counts.dataMapLossyViolations += 1;
        if (dataMapViolations.length < 32) {
          dataMapViolations.push({
            file: path.relative(resolved.dir, impPath),
            channel,
            compressMode: modeVal,
          });
        }
      }
      continue;
    }

    if (channel !== 'albedo_ao') {
      continue;
    }

    const compliant = isAlbedoPresetCompliant(params);
    if (compliant) {
      counts.albedoAlreadyCompliant += 1;
      if (vramTexture) counts.albedoAlreadyVramImported += 1;
    } else {
      counts.albedoNeedsUpdate += 1;
      if (nonCompliantAlbedoSamples.length < 10) {
        nonCompliantAlbedoSamples.push(path.relative(resolved.dir, impPath));
      }
    }

    const pngPath = impPath.slice(0, -'.import'.length);
    const dims = readPngDimensions(pngPath);
    if (dims) {
      counts.albedoPngDimensionsRead += 1;
      const est = computeAlbedoPageVramEstimate(dims.width, dims.height);
      totalRgba8NoMipBytes += est.rgba8NoMipBytes;
      totalRgba8WithMipBytes += est.rgba8WithMipBytes;
      totalBc7WithMipBytes += est.bc7WithMipBytes;
      totalSavingsWithMipBytes += est.savingsWithMipBytes;
    } else {
      counts.albedoPngDimensionsMissing += 1;
    }

    if (mode === 'apply' && !compliant) {
      // Hard runtime self-assertion: NEVER write a data map!
      if (classifyImportFile(impPath) !== 'albedo_ao') {
        throw new Error(`GUARDRAIL ABORT: attempted to modify non-albedo file ${impPath}`);
      }
      const rewritten = rewriteAlbedoImportText(rawText, TARGET_ALBEDO_PARAMS);
      if (rewritten.changed) {
        fs.writeFileSync(impPath, rewritten.text, 'utf8');
        counts.albedoUpdated += 1;
      }
    }
  }

  const assetCount = Math.max(1, uniqueAlbedoAssets.size);
  const avgAlbedoRgba8MipPerAssetBytes = totalRgba8WithMipBytes / assetCount;
  const avgAlbedoBc7MipPerAssetBytes = totalBc7WithMipBytes / assetCount;
  const avgAlbedoSavingsPerAssetBytes = totalSavingsWithMipBytes / assetCount;

  const vramProjection = {
    uniqueAssetsScanned: uniqueAlbedoAssets.size,
    albedoPagesMeasured: counts.albedoPngDimensionsRead,
    fullCatalogRgba8NoMipGb: round2(totalRgba8NoMipBytes / BYTES_PER_GIB),
    fullCatalogRgba8WithMipGb: round2(totalRgba8WithMipBytes / BYTES_PER_GIB),
    fullCatalogBc7WithMipGb: round2(totalBc7WithMipBytes / BYTES_PER_GIB),
    fullCatalogAlbedoSavingsGb: round2(totalSavingsWithMipBytes / BYTES_PER_GIB),
    albedoReductionPct:
      totalRgba8WithMipBytes > 0
        ? round2((totalSavingsWithMipBytes / totalRgba8WithMipBytes) * 100.0)
        : 0,
    avgAlbedoRgba8MipPerAssetMb: round2(avgAlbedoRgba8MipPerAssetBytes / BYTES_PER_MIB),
    avgAlbedoBc7MipPerAssetMb: round2(avgAlbedoBc7MipPerAssetBytes / BYTES_PER_MIB),
    projectedHigh256Rgba8Mb: round2((avgAlbedoRgba8MipPerAssetBytes * 256) / BYTES_PER_MIB),
    projectedHigh256Bc7Mb: round2((avgAlbedoBc7MipPerAssetBytes * 256) / BYTES_PER_MIB),
    projectedHigh256SavingsMb: round2((avgAlbedoSavingsPerAssetBytes * 256) / BYTES_PER_MIB),
    projectedUltra384Rgba8Mb: round2((avgAlbedoRgba8MipPerAssetBytes * 384) / BYTES_PER_MIB),
    projectedUltra384Bc7Mb: round2((avgAlbedoBc7MipPerAssetBytes * 384) / BYTES_PER_MIB),
    projectedUltra384SavingsMb: round2((avgAlbedoSavingsPerAssetBytes * 384) / BYTES_PER_MIB),
    projectedOldHigh512ToNewHigh256SavingsMb: round2(
      (avgAlbedoRgba8MipPerAssetBytes * 512 - avgAlbedoBc7MipPerAssetBytes * 256) / BYTES_PER_MIB
    ),
    projectedOldUltra1024ToNewUltra384SavingsMb: round2(
      (avgAlbedoRgba8MipPerAssetBytes * 1024 - avgAlbedoBc7MipPerAssetBytes * 384) / BYTES_PER_MIB
    ),
  };

  const guardrailsOk =
    counts.dataMapsScheduledForCompression === 0 &&
    counts.dataMapsModified === 0 &&
    counts.dataMapLossyViolations === 0;

  let ok = guardrailsOk;
  if (mode === 'check') {
    ok = guardrailsOk && counts.albedoNeedsUpdate === 0;
  }

  return {
    ok,
    mode,
    catalogDir: resolved.dir,
    catalogSource: resolved.source,
    sampleLimit: sample > 0 ? sample : null,
    targetAlbedoParams: TARGET_ALBEDO_PARAMS,
    counts,
    guardrails: {
      ok: guardrailsOk,
      dataMapsProtected: counts.dataMapsTotal,
      dataMapsCompressed: counts.dataMapsScheduledForCompression + counts.dataMapsModified,
      dataMapLossyViolations: counts.dataMapLossyViolations,
    },
    vramProjection,
    dataMapViolations,
    nonCompliantAlbedoSamples,
    elapsedMs: Date.now() - startedMs,
  };
}

function formatTextReport(rep) {
  if (rep.error) {
    return `ERROR repack-catalog-vram-presets (${rep.mode}): ${rep.error}`;
  }
  const c = rep.counts;
  const v = rep.vramProjection;
  const lines = [
    `Catalog VRAM Preset Repack (${rep.mode}) [${rep.elapsedMs} ms]`,
    `  catalog_dir: ${rep.catalogDir} (source=${rep.catalogSource})`,
    `  scanned_imports: ${c.scannedImports} / ${c.totalDiscoveredImports}${rep.sampleLimit ? ` (sample=${rep.sampleLimit})` : ''}`,
    `  channel_breakdown: albedo_ao=${c.albedoAo}, mat_rg8_ba=${c.matRg8Ba}, ao4=${c.ao4}, coverage_emissive=${c.coverageEmissive}, mat_id=${c.matId}, other=${c.other}`,
    `  albedo_status: compliant=${c.albedoAlreadyCompliant} (vram_imported=${c.albedoAlreadyVramImported}), needs_update=${c.albedoNeedsUpdate}, updated=${c.albedoUpdated}`,
    `  data_map_guardrail: protected=${c.dataMapsTotal}, compressed=0, lossy_violations=${c.dataMapLossyViolations} [${rep.guardrails.ok ? 'PASS' : 'FAIL'}]`,
    `  albedo_vram_projection (${v.albedoPagesMeasured} pages across ${v.uniqueAssetsScanned} assets):`,
    `    full_catalog_albedo: ${v.fullCatalogRgba8WithMipGb} GB RGBA8+mip -> ${v.fullCatalogBc7WithMipGb} GB BC7+mip (saves ${v.fullCatalogAlbedoSavingsGb} GB, -${v.albedoReductionPct}%)`,
    `    high_256_working_set: ${v.projectedHigh256Rgba8Mb} MB RGBA8+mip -> ${v.projectedHigh256Bc7Mb} MB BC7+mip (saves ${v.projectedHigh256SavingsMb} MB; vs old High-512 saves ${v.projectedOldHigh512ToNewHigh256SavingsMb} MB)`,
    `    ultra_384_working_set: ${v.projectedUltra384Rgba8Mb} MB RGBA8+mip -> ${v.projectedUltra384Bc7Mb} MB BC7+mip (saves ${v.projectedUltra384SavingsMb} MB; vs old Ultra-1024 saves ${v.projectedOldUltra1024ToNewUltra384SavingsMb} MB)`,
    `  result: ${rep.ok ? 'PASS' : 'FAIL'}`,
  ];
  if (rep.dataMapViolations.length > 0) {
    lines.push('  data_map_violations:');
    for (const viol of rep.dataMapViolations) {
      lines.push(`    - ${viol.file} (${viol.channel}): compress/mode=${viol.compressMode} (expected 0)`);
    }
  }
  return lines.join('\n');
}

function main() {
  const { values } = parseArgs({
    options: {
      'dry-run': { type: 'boolean', default: false },
      apply: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
      sample: { type: 'string' },
      'catalog-dir': { type: 'string' },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
  });

  if (values.help) {
    console.log(
      [
        'Usage: node scripts/engineering/repack-catalog-vram-presets.mjs [options]',
        '',
        'Options:',
        '  --dry-run             Scan catalog and report projected BC7 VRAM savings without modifying files (default)',
        '  --apply               Update ONLY *_albedo_ao.png.import to BC7/BPTC VRAM compression (compress/mode=2)',
        '  --check               Exit 0 iff all *_albedo_ao.png.import match BC7 preset and 0 data maps are lossy',
        '  --sample <N>          Deterministically sample N .png.import files stratified across channels',
        '  --catalog-dir <PATH>  Override catalog directory path',
        '  --json                Emit machine-readable JSON summary',
        '  --help                Show this help message',
      ].join('\n')
    );
    return;
  }

  let mode = 'dry-run';
  if (values.apply && values.check) {
    console.error('ERROR: --apply and --check are mutually exclusive.');
    process.exitCode = 1;
    return;
  }
  if (values.apply) mode = 'apply';
  else if (values.check) mode = 'check';

  const sample = values.sample !== undefined ? Number.parseInt(values.sample, 10) : 0;
  if (values.sample !== undefined && (!Number.isFinite(sample) || sample <= 0)) {
    console.error(`ERROR: --sample must be a positive integer (got '${values.sample}').`);
    process.exitCode = 1;
    return;
  }

  const report = runRepack({
    mode,
    catalogDir: values['catalog-dir'] || '',
    sample,
  });

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatTextReport(report));
  }

  if (!report.ok) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
