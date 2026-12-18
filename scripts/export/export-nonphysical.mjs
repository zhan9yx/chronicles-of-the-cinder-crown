#!/usr/bin/env node
/**
 * @file scripts/export/export-nonphysical.mjs
 * Deterministic exporter for all nonphysical catalog entries (Blueprint §3.5 403B).
 *
 * Reads the real asset catalog (strictly read-only), applies WorldAssetPolicy via
 * `resolve_use(entry, capabilities)`, audits the 150 historical baseline entries
 * (42 weather/water effects + 17 facial expressions + 91 remaining UI/data/event
 * entries), and emits deterministic fixture `rust/seed_core/fixtures/native/403b.json`.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadAssetCatalog } from '../engineering/lib/asset-catalog.mjs';
import { replacementSystem } from '../../src/core/asset_runtime/WorldAssetPolicy.js';
import {
  DEFAULT_CAPABILITIES,
  USE_KINDS,
  resolve_use,
} from './lib/preview-routes.mjs';

export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const SCHEMA_VERSION_403B = 'nonphysical_routes_v1';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_OUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '403b.json'
);

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export async function exportNonphysicalCatalog(capabilities = DEFAULT_CAPABILITIES) {
  const { descriptors } = await loadAssetCatalog();
  const entries = [];
  const systemCounts = {};
  const useKindCounts = {};

  for (const desc of descriptors) {
    const packId = String(desc.packId || '');
    for (const rawEntry of desc.entries || []) {
      const sys = replacementSystem(packId, rawEntry);
      if (!sys) continue;
      const resolved = resolve_use(
        {
          ...rawEntry,
          packId,
          assetId: rawEntry.assetId ?? rawEntry.id,
        },
        capabilities
      );
      if (resolved.use_kind === USE_KINDS.PHYSICAL) {
        throw new Error(
          `Nonphysical entry '${resolved.asset_id}' illegally resolved to Physical`
        );
      }
      entries.push(resolved);
      systemCounts[resolved.system] = (systemCounts[resolved.system] || 0) + 1;
      useKindCounts[resolved.use_kind] = (useKindCounts[resolved.use_kind] || 0) + 1;
    }
  }

  entries.sort((a, b) => {
    if (a.pack_id !== b.pack_id) return a.pack_id.localeCompare(b.pack_id);
    return a.asset_id.localeCompare(b.asset_id);
  });

  const sortedSystemCounts = Object.fromEntries(
    Object.keys(systemCounts)
      .sort()
      .map((k) => [k, systemCounts[k]])
  );
  const sortedUseKindCounts = Object.fromEntries(
    Object.keys(useKindCounts)
      .sort()
      .map((k) => [k, useKindCounts[k]])
  );

  const weatherWaterCount =
    (sortedSystemCounts.weather_fx || 0) + (sortedSystemCounts.water_weather_fx || 0);
  const facialExpressionCount = sortedSystemCounts.avatar_expression || 0;
  const remainingAuditedCount = entries.length - weatherWaterCount - facialExpressionCount;

  const payload = {
    ticket: '403B',
    base_sha: BASELINE_SHA,
    schema_version: SCHEMA_VERSION_403B,
    summary: {
      total_nonphysical: entries.length,
      historical_baseline_total: 150,
      weather_water_count: weatherWaterCount,
      facial_expression_count: facialExpressionCount,
      remaining_audited_count: remainingAuditedCount,
      system_counts: sortedSystemCounts,
      use_kind_counts: sortedUseKindCounts,
    },
    entries,
  };

  return {
    ...payload,
    fixture_sha256: sha256Hex(canonicalJson(payload)),
  };
}

export async function writeFixture403b(outPath = DEFAULT_OUT_PATH) {
  const report = await exportNonphysicalCatalog(DEFAULT_CAPABILITIES);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const outIdx = process.argv.indexOf('--out');
  const outPath =
    outIdx !== -1 && process.argv[outIdx + 1]
      ? path.resolve(process.argv[outIdx + 1])
      : DEFAULT_OUT_PATH;
  const report = await writeFixture403b(outPath);
  console.log(
    JSON.stringify({
      ok: true,
      ticket: '403B',
      outPath,
      summary: report.summary,
      fixture_sha256: report.fixture_sha256,
    })
  );
}
