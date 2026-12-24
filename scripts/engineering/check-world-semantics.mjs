#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { auditWorldSemantics } from './lib/world-semantics.mjs';

const DEFAULT_POOL_PATH = 'godot/data/world_asset_pool_v1.json';
const DEFAULT_REGISTRY_PATH = 'godot/data/full_catalog_registry.json';
const DEFAULT_CONSTRAINTS_PATH = 'data/asset_standards/world_role_constraints.v1.json';

const readJson = file => JSON.parse(readFileSync(resolve(file), 'utf8'));

function writeJson(file, data) {
  const abs = resolve(file);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, JSON.stringify(data, null, 2) + '\n');
}

function main() {
  const { values } = parseArgs({
    options: {
      pool: { type: 'string', default: DEFAULT_POOL_PATH },
      registry: { type: 'string', default: DEFAULT_REGISTRY_PATH },
      constraints: { type: 'string', default: DEFAULT_CONSTRAINTS_PATH },
      out: { type: 'string' },
      json: { type: 'boolean', default: false },
      strict: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    console.log(
      'Usage: node scripts/engineering/check-world-semantics.mjs [--pool <path>] [--registry <path>] [--constraints <path>] [--out <path>] [--json] [--strict]'
    );
    return;
  }

  const pool = readJson(values.pool);
  const registry = readJson(values.registry);
  const constraints = readJson(values.constraints);

  const { ok, report } = auditWorldSemantics({
    pool,
    registry,
    constraints,
    strict: values.strict,
  });

  if (values.out) {
    writeJson(values.out, report);
  }

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    const summary = {
      totalScanned: report.totalScanned,
      affectedAssetCount: report.affectedAssetCount,
      errorAssetCount: report.errorAssetCount,
      violationCount: report.violationCount,
      errorCount: report.errorCount,
      warningCount: report.warningCount,
      allowlistedCount: report.allowlistedCount,
      strict: report.strict,
      ok: report.ok,
      byRule: report.byRule,
      byCategory: report.byCategory,
    };
    console.log(JSON.stringify(summary, null, 2));
    if (report.violations.length > 0) {
      const preview = report.violations.slice(0, 25);
      console.error('[check-world-semantics] Top findings (' + preview.length + '/' + report.violations.length + '):');
      for (const v of preview) {
        const fix = [v.suggestion?.category, v.suggestion?.role, v.suggestion?.mode].filter(Boolean).join('/');
        console.error(
          '  [' + v.severity.toUpperCase() + '] ' + v.ruleId + ' ' + v.assetId +
          ' (' + v.category + '/' + (v.role || 'null') + '/' + (v.mode || 'null') + '): ' +
          v.message + (fix ? ' -> suggest ' + fix : '')
        );
      }
      if (report.violations.length > preview.length) {
        console.error('  ... use --out <file> or --json for all ' + report.violations.length + ' findings.');
      }
    }
  }

  if (values.strict && !ok) {
    process.exitCode = 1;
  }
}

try {
  main();
} catch (error) {
  console.error('[check-world-semantics]', error.message);
  process.exitCode = 1;
}
