#!/usr/bin/env node
/**
 * @file scripts/visual/run-visual-regression.mjs
 * WP-04-07 17-Scenario x Multi-Resolution Visual Regression Runner.
 *
 * Red-line compliance:
 *   - Strictly READ-ONLY during regression runs: NEVER silently overwrites or updates
 *     scripts/visual/baselines/manifest.json to hide diffs.
 *   - Outputs structured Before/After diff reports whenever any unmasked pixel, widget layout,
 *     HUD coverage threshold, or spatial map domain drifts from baseline.
 *   - Supports 1280x800, 1440x900, 1920x1080, HiDPI (1440x900@dpr2), and UI Scale (1280x800@scale1.25).
 *   - Strictly zero Unicode emojis, zero spaced middle-dots, and zero CSS blur-filter usage.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CANONICAL_VIEWPORT_MATRIX,
  VISUAL_SCENARIO_IDS,
  parseViewportConfig,
} from './scenarios.mjs';
import { VisualScenario } from './VisualScenario.mjs';
import { compareCaptureAgainstManifestEntry } from './compare-masked.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_BASELINE_MANIFEST_PATH = path.resolve(
  __dirname,
  'baselines',
  'manifest.json'
);

export function makeBaselineKey(scenarioId, viewportId) {
  return `${scenarioId}::${viewportId}`;
}

export function resolveRequestedScenarios(rawScenes = 'all') {
  if (!rawScenes || rawScenes === 'all') {
    return [...VISUAL_SCENARIO_IDS];
  }
  if (Array.isArray(rawScenes)) {
    return rawScenes.map((s) => String(s).trim()).filter(Boolean);
  }
  return String(rawScenes)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function resolveRequestedViewports(options = {}) {
  const {
    sizes = null,
    includeHidpi = true,
    includeUiScale = true,
  } = options;

  if (!sizes) {
    return CANONICAL_VIEWPORT_MATRIX.filter((vp) => {
      if (!includeHidpi && vp.devicePixelRatio > 1) return false;
      if (!includeUiScale && vp.uiScale !== 1.0) return false;
      return true;
    });
  }

  const list = Array.isArray(sizes)
    ? sizes.map((v) => parseViewportConfig(v))
    : String(sizes)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => parseViewportConfig(s));

  const seen = new Set(list.map((v) => v.id));
  if (includeHidpi && !seen.has('1440x900@dpr2')) {
    list.push(parseViewportConfig('1440x900@dpr2'));
    seen.add('1440x900@dpr2');
  }
  if (includeUiScale && !seen.has('1280x800@scale1.25')) {
    list.push(parseViewportConfig('1280x800@scale1.25'));
    seen.add('1280x800@scale1.25');
  }
  return list;
}

/**
 * Generates a fresh baseline manifest object across all 17 canonical scenarios x 5 viewports.
 */
export function buildBaselineManifest(options = {}) {
  const scenarioIds = resolveRequestedScenarios(options.scenes || 'all');
  const viewports = resolveRequestedViewports({
    sizes: options.sizes || null,
    includeHidpi: options.includeHidpi !== false,
    includeUiScale: options.includeUiScale !== false,
  });

  const entries = {};
  for (const scenarioId of scenarioIds) {
    for (const vp of viewports) {
      const frame = VisualScenario.capture(scenarioId, vp, { includeRgba: false });
      const key = makeBaselineKey(scenarioId, frame.viewport.id);
      entries[key] = {
        key,
        scenarioId: frame.scenarioId,
        titleZh: frame.titleZh,
        viewportId: frame.viewport.id,
        width: frame.width,
        height: frame.height,
        rasterWidth: frame.rasterWidth,
        rasterHeight: frame.rasterHeight,
        devicePixelRatio: frame.viewport.devicePixelRatio,
        uiScale: frame.viewport.uiScale,
        hudMode: frame.hudMode,
        fixedSeed: frame.fixedSeed,
        domainKey: frame.domainAudit.domainKey,
        surfaceLandmarkCount: frame.domainAudit.surfaceLandmarkCount,
        maxHudCoverageRatio: frame.maxHudCoverageRatio,
        hudCoverageRatio: frame.hudCoverageRatio,
        dynamicMaskCount: frame.pixelMasks.length,
        unmaskedPixelSha256: frame.unmaskedPixelSha256,
        fullPixelSha256: frame.fullPixelSha256,
        layoutDigestSha256: frame.layoutDigestSha256,
      };
    }
  }

  return {
    schemaVersion: 1,
    workPackage: 'WP-04-07',
    contractVersion: 1,
    scenarioCount: scenarioIds.length,
    viewportCount: viewports.length,
    entryCount: Object.keys(entries).length,
    viewports: viewports.map((v) => v.id),
    scenarios: scenarioIds,
    entries,
  };
}

/**
 * Runs read-only visual regression checks against scripts/visual/baselines/manifest.json.
 * Never modifies manifest.json.
 */
export function runVisualRegression(options = {}) {
  const startMs = Date.now();
  const manifestPath = path.resolve(options.manifestPath || DEFAULT_BASELINE_MANIFEST_PATH);
  if (!fs.existsSync(manifestPath)) {
    return {
      ok: false,
      exitCode: 1,
      errorCode: 'BASELINE_MANIFEST_NOT_FOUND',
      manifestPath,
      totalChecked: 0,
      passedCount: 0,
      failedCount: 1,
      failures: [{ errorCode: 'BASELINE_MANIFEST_NOT_FOUND', manifestPath }],
      results: [],
      durationMs: Date.now() - startMs,
    };
  }

  const manifestStatBefore = fs.statSync(manifestPath);
  const manifestRawBefore = fs.readFileSync(manifestPath, 'utf8');
  const manifest = JSON.parse(manifestRawBefore);

  const scenarioIds = resolveRequestedScenarios(options.scenes || 'all');
  const viewports = resolveRequestedViewports({
    sizes: options.sizes || null,
    includeHidpi: options.includeHidpi !== false,
    includeUiScale: options.includeUiScale !== false,
  });

  const results = [];
  const failures = [];

  for (const scenarioId of scenarioIds) {
    for (const vp of viewports) {
      const needPng = Boolean(options.savePngDir);
      const frame = VisualScenario.capture(scenarioId, vp, {
        ...(options.captureOptions || {}),
        includeRgba: needPng,
      });

      if (needPng) {
        fs.mkdirSync(options.savePngDir, { recursive: true });
        const pngFile = path.join(
          options.savePngDir,
          `${frame.scenarioId}__${frame.viewport.id.replace(/[^a-zA-Z0-9._-]/g, '_')}.png`
        );
        fs.writeFileSync(pngFile, frame.toPngBuffer());
      }

      const key = makeBaselineKey(frame.scenarioId, frame.viewport.id);
      const entry = manifest.entries ? manifest.entries[key] : null;
      const cmp = compareCaptureAgainstManifestEntry(entry, frame);

      if ((frame.maskedWidgetOverlaps || []).length > 0) {
        cmp.ok = false;
        cmp.errorCode = 'DYNAMIC_MASK_OVERLAPS_WIDGET';
        cmp.errors.push(`DYNAMIC_MASK_OVERLAPS_WIDGET: ${frame.maskedWidgetOverlaps.join(',')}`);
        cmp.requiresHumanReview = true;
      }

      results.push(cmp);
      if (!cmp.ok) {
        failures.push(cmp);
      }
    }
  }

  // Enforce read-only invariant on baseline manifest
  const manifestStatAfter = fs.statSync(manifestPath);
  const manifestUnmodified = manifestStatBefore.mtimeMs === manifestStatAfter.mtimeMs;

  const ok = failures.length === 0 && manifestUnmodified;
  return {
    ok,
    exitCode: ok ? 0 : 1,
    manifestPath,
    manifestUnmodified,
    scenarioCount: scenarioIds.length,
    viewportCount: viewports.length,
    totalChecked: results.length,
    passedCount: results.length - failures.length,
    failedCount: failures.length,
    failures,
    results,
    durationMs: Date.now() - startMs,
  };
}

function parseCliArgs(argv) {
  const opts = {
    scenes: 'all',
    sizes: null,
    includeHidpi: false,
    includeUiScale: false,
    explicitSizesGiven: false,
    manifestPath: DEFAULT_BASELINE_MANIFEST_PATH,
    writeInitialManifest: false,
    savePngDir: null,
    json: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--scenes' && argv[i + 1]) {
      opts.scenes = argv[i + 1];
      i += 1;
    } else if (arg === '--sizes' && argv[i + 1]) {
      opts.sizes = argv[i + 1];
      opts.explicitSizesGiven = true;
      i += 1;
    } else if (arg === '--include-hidpi') {
      opts.includeHidpi = true;
    } else if (arg === '--include-uiscale') {
      opts.includeUiScale = true;
    } else if (arg === '--manifest' && argv[i + 1]) {
      opts.manifestPath = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--save-png-dir' && argv[i + 1]) {
      opts.savePngDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--write-initial-manifest') {
      opts.writeInitialManifest = true;
    } else if (arg === '--json') {
      opts.json = true;
    }
  }

  if (!opts.explicitSizesGiven && !opts.includeHidpi && !opts.includeUiScale) {
    opts.includeHidpi = true;
    opts.includeUiScale = true;
  }

  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));

  if (opts.writeInitialManifest) {
    const manifest = buildBaselineManifest({
      scenes: 'all',
      sizes: null,
      includeHidpi: true,
      includeUiScale: true,
    });
    fs.mkdirSync(path.dirname(opts.manifestPath), { recursive: true });
    fs.writeFileSync(opts.manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    console.log(
      `[visual-qa] Initialized baseline manifest (${manifest.entryCount} entries) at ${path.relative(process.cwd(), opts.manifestPath)}`
    );
    process.exit(0);
  }

  const report = runVisualRegression({
    scenes: opts.scenes,
    sizes: opts.sizes,
    includeHidpi: opts.includeHidpi,
    includeUiScale: opts.includeUiScale,
    manifestPath: opts.manifestPath,
    savePngDir: opts.savePngDir,
  });

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else if (report.ok) {
    console.log(
      `[visual-qa] PASS ${report.passedCount}/${report.totalChecked} scenario-viewport baselines (${report.scenarioCount} scenes x ${report.viewportCount} viewports, ${report.durationMs}ms)`
    );
  } else {
    console.error(
      `[visual-qa] FAIL ${report.failedCount}/${report.totalChecked} regressions detected (requires human review; baseline manifest NOT modified):`
    );
    for (const f of report.failures.slice(0, 10)) {
      console.error(
        `  - ${f.scenarioId || 'manifest'} @ ${f.viewportId || '-'}: ${(f.errors || [f.errorCode]).join(' | ')}`
      );
    }
  }

  process.exit(report.exitCode);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
