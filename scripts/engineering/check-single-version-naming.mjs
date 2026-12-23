#!/usr/bin/env node
/**
 * @file scripts/engineering/check-single-version-naming.mjs
 * Permanent deterministic CI gate verifying single-version consolidation and
 * canonical display-name hygiene across ALL enabled catalog entries (`loadAssetCatalog()`):
 *   1. 0 catalog entries expose multi-version `styleVariants` / `variantB` / `hasDualVariant`
 *      (except explicit pending allowlist in `data/asset_standards/single_version_merge_traits_pending.json`
 *       and `race_steppe_nomad_human` outfit showcase).
 *   2. 0 entries missing Chinese `name` (`name === nameEn` with ASCII-only `name`, or empty `name`/`nameEn`).
 *   3. 0 entries with forbidden version tags (`V2`, `V3`, `风格变体`, `旧版`, `新版`) or `(Xm)` dimensions
 *      in `name` / `nameEn`.
 *   4. 0 `' \u00b7 '` (space-middot-space or adjacent-space middot) or emoji in `name` / `nameEn`.
 *
 * Usage:
 *   node scripts/engineering/check-single-version-naming.mjs [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ensureThreeRuntime } from './render-voxel-contact-sheet.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const ALLOWLIST_PATH = path.join(REPO_ROOT, 'data/asset_standards/single_version_merge_traits_pending.json');

const CJK_RE = /[\u3400-\u9fff]/;
const FORBIDDEN_VERSION_TAG_RE = /\b[Vv][2-9]\b|风格变体|旧版|新版/;
const FORBIDDEN_DIMENSION_RE = /\(\s*\d+(?:\.\d+)?\s*m\s*\)/i;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function loadAllowlist() {
  if (!fs.existsSync(ALLOWLIST_PATH)) {
    return { pendingIds: new Set(), outfitExemptIds: new Set(['race_steppe_nomad_human']) };
  }
  const raw = JSON.parse(fs.readFileSync(ALLOWLIST_PATH, 'utf8'));
  const pendingIds = new Set((raw.mergeTraitsPending || []).map((item) => item.id).filter(Boolean));
  const outfitExemptIds = new Set(raw.outfitShowcaseExemptions || ['race_steppe_nomad_human']);
  return { pendingIds, outfitExemptIds };
}

export async function runSingleVersionNamingGate() {
  await ensureThreeRuntime();
  const { loadAssetCatalog } = await import('./lib/asset-catalog.mjs');
  const { descriptors } = await loadAssetCatalog();
  const { pendingIds, outfitExemptIds } = loadAllowlist();

  const errors = [];
  let totalEntries = 0;
  let allowlistedPendingDualCount = 0;
  const seenPendingDual = new Set();

  for (const pack of descriptors) {
    const packId = pack.packId;
    for (const entry of pack.entries || []) {
      totalEntries += 1;
      const id = entry?.id || '(unknown)';
      const name = String(entry?.name ?? '');
      const nameEn = String(entry?.nameEn ?? '');

      // 1. Multi-version exposure check
      const exposesMultiVersion = Boolean(
        entry?.hasDualVariant === true ||
          entry?.variantB ||
          (entry?.styleVariants && typeof entry.styleVariants === 'object' && Object.keys(entry.styleVariants).length > 1)
      );
      if (exposesMultiVersion) {
        if (pendingIds.has(id) || outfitExemptIds.has(id)) {
          allowlistedPendingDualCount += 1;
          seenPendingDual.add(id);
        } else {
          errors.push({
            rule: 'multi_version_exposed',
            id,
            packId,
            detail: 'Entry exposes styleVariants / variantB / hasDualVariant outside pending merge_traits allowlist',
          });
        }
      }

      // 2. Missing Chinese display name check
      if (!name.trim() || !nameEn.trim()) {
        errors.push({
          rule: 'empty_display_name',
          id,
          packId,
          name,
          nameEn,
        });
      } else if (!CJK_RE.test(name) && name.trim() === nameEn.trim()) {
        errors.push({
          rule: 'missing_chinese_name',
          id,
          packId,
          name,
          nameEn,
        });
      }

      // 3. Forbidden version tags & (Xm) dimension suffixes
      if (FORBIDDEN_VERSION_TAG_RE.test(name) || FORBIDDEN_VERSION_TAG_RE.test(nameEn)) {
        errors.push({
          rule: 'forbidden_version_tag',
          id,
          packId,
          name,
          nameEn,
        });
      }
      if (FORBIDDEN_DIMENSION_RE.test(name) || FORBIDDEN_DIMENSION_RE.test(nameEn)) {
        errors.push({
          rule: 'forbidden_dimension_suffix',
          id,
          packId,
          name,
          nameEn,
        });
      }

      // 4. Spaced middle-dot and emoji hygiene
      if (SPACED_MIDDOT_RE.test(name) || SPACED_MIDDOT_RE.test(nameEn)) {
        errors.push({
          rule: 'forbidden_spaced_middot',
          id,
          packId,
          name,
          nameEn,
        });
      }
      if (EMOJI_RE.test(name) || EMOJI_RE.test(nameEn)) {
        errors.push({
          rule: 'forbidden_emoji',
          id,
          packId,
          name,
          nameEn,
        });
      }
    }
  }

  return {
    ok: errors.length === 0,
    totalEntries,
    errorCount: errors.length,
    allowlistedPendingDualCount,
    allowlistedPendingDualExpected: pendingIds.size,
    errors,
  };
}

async function main() {
  const jsonMode = process.argv.includes('--json');
  const result = await runSingleVersionNamingGate();
  if (jsonMode) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(
      `[check-single-version-naming] PASS (${result.totalEntries} entries checked, 0 errors, ${result.allowlistedPendingDualCount}/${result.allowlistedPendingDualExpected} allowlisted merge_traits pending)`
    );
  } else {
    console.error(
      `[check-single-version-naming] FAIL (${result.errorCount} errors across ${result.totalEntries} entries):`
    );
    for (const err of result.errors.slice(0, 40)) {
      console.error(`  - [${err.rule}] ${err.id} (${err.packId}): ${err.detail || `${err.name} | ${err.nameEn}`}`);
    }
    if (result.errors.length > 40) {
      console.error(`  ... and ${result.errors.length - 40} more`);
    }
  }
  if (!result.ok) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error('[check-single-version-naming] ERROR:', err);
    process.exit(1);
  });
}
