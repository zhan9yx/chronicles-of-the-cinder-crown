#!/usr/bin/env node
/**
 * @file scripts/engineering/check-single-version-naming.mjs
 * Permanent deterministic CI gate verifying single-version consolidation and
 * canonical naming hygiene across ALL enabled catalog entries (`loadAssetCatalog()`):
 *   1. `data/asset_standards/canonical_naming.v1.json` loads and validates cleanly
 *      (including all 16 runtime category `<cat>` prefixes and regex rules).
 *   2. `data/asset_standards/asset_id_aliases.v1.json` has zero self-references,
 *      zero cycles, and every `canonicalId` exists in `loadAssetCatalog()`.
 *   3. `mergeTraitsPending` in `data/asset_standards/single_version_merge_traits_pending.json`
 *      is strictly empty (`0` pending).
 *   4. 0 catalog entries expose multi-version `styleVariants` / `variantB` / `hasDualVariant`
 *      (except explicit modular outfit showcase exemption `race_steppe_nomad_human`).
 *   5. 0 `entry.id` contains explicit version/variant tokens (`_v2`..`_v9`, `_legacy`,
 *      `_variant`, `_alt`) except explicitly listed grandfathered IDs in `canonical_naming.v1.json`.
 *   6. 0 entries missing Chinese `name` (`name === nameEn` with ASCII-only `name`, or empty `name`/`nameEn`).
 *   7. 0 entries with forbidden version tags (`V2`, `V3`, `风格变体`, `旧版`, `新版`) or `(Xm)` dimensions
 *      in `name` / `nameEn`.
 *   8. 0 `' \u00b7 '` (space-middot-space or adjacent-space middot) or emoji in `name` / `nameEn`.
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
const CANONICAL_NAMING_PATH = path.join(REPO_ROOT, 'data/asset_standards/canonical_naming.v1.json');
const ALIASES_PATH = path.join(REPO_ROOT, 'data/asset_standards/asset_id_aliases.v1.json');

const CJK_RE = /[\u3400-\u9fff]/;
const DEFAULT_FORBIDDEN_VERSION_TAG_RE = /\b[Vv][2-9]\b|风格变体|旧版|新版/;
const DEFAULT_FORBIDDEN_DIMENSION_RE = /\(\s*\d+(?:\.\d+)?\s*m\s*\)/i;
const DEFAULT_FORBIDDEN_ID_VERSION_RE = /(?:^|_)(?:v[2-9]|legacy|variant|alt)(?:_|$)/i;
const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function compileRegex(pattern, flags, fallback, errors, fieldName) {
  if (typeof pattern !== 'string' || !pattern.length) {
    errors.push({
      rule: 'canonical_naming_invalid_schema',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: `Missing or empty regex string for ${fieldName}`,
    });
    return fallback;
  }
  try {
    return new RegExp(pattern, flags);
  } catch (err) {
    errors.push({
      rule: 'canonical_naming_invalid_regex',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: `Invalid regex for ${fieldName}: ${err.message}`,
    });
    return fallback;
  }
}

function loadAndValidateCanonicalNaming(errors) {
  if (!fs.existsSync(CANONICAL_NAMING_PATH)) {
    errors.push({
      rule: 'canonical_naming_missing',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: 'Missing required file data/asset_standards/canonical_naming.v1.json',
    });
    return {
      data: null,
      categoryPrefixes: {},
      grandfatheredVersionedIds: new Set(),
      forbiddenIdVersionRe: DEFAULT_FORBIDDEN_ID_VERSION_RE,
      forbiddenDisplayVersionRe: DEFAULT_FORBIDDEN_VERSION_TAG_RE,
      forbiddenDisplayDimensionRe: DEFAULT_FORBIDDEN_DIMENSION_RE,
      outfitExemptIds: new Set(['race_steppe_nomad_human']),
    };
  }

  let rawText;
  let data;
  try {
    rawText = fs.readFileSync(CANONICAL_NAMING_PATH, 'utf8');
    data = JSON.parse(rawText);
  } catch (err) {
    errors.push({
      rule: 'canonical_naming_parse_error',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: `Failed to parse canonical_naming.v1.json: ${err.message}`,
    });
    return {
      data: null,
      categoryPrefixes: {},
      grandfatheredVersionedIds: new Set(),
      forbiddenIdVersionRe: DEFAULT_FORBIDDEN_ID_VERSION_RE,
      forbiddenDisplayVersionRe: DEFAULT_FORBIDDEN_VERSION_TAG_RE,
      forbiddenDisplayDimensionRe: DEFAULT_FORBIDDEN_DIMENSION_RE,
      outfitExemptIds: new Set(['race_steppe_nomad_human']),
    };
  }

  if (SPACED_MIDDOT_RE.test(rawText) || EMOJI_RE.test(rawText)) {
    errors.push({
      rule: 'canonical_naming_hygiene',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: 'canonical_naming.v1.json must contain zero spaced middots and zero emoji',
    });
  }

  if (data.schemaVersion !== 1) {
    errors.push({
      rule: 'canonical_naming_invalid_schema',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: `Expected schemaVersion 1, got ${JSON.stringify(data.schemaVersion)}`,
    });
  }

  const entryIdSpec = data.entryIdSpec || {};
  const categoryPrefixes = entryIdSpec.categoryPrefixes || {};
  const prefixEntries = Object.entries(categoryPrefixes);
  if (prefixEntries.length !== 16) {
    errors.push({
      rule: 'canonical_naming_category_count',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: `Expected exactly 16 runtime categoryPrefixes, got ${prefixEntries.length}`,
    });
  }

  const seenPrefixes = new Set();
  for (const [cat, prefix] of prefixEntries) {
    if (typeof prefix !== 'string' || !/^[a-z]{2,4}$/.test(prefix)) {
      errors.push({
        rule: 'canonical_naming_invalid_prefix',
        id: cat,
        packId: 'data/asset_standards',
        detail: `Invalid <cat> prefix "${prefix}" for category "${cat}"`,
      });
    } else if (seenPrefixes.has(prefix)) {
      errors.push({
        rule: 'canonical_naming_duplicate_prefix',
        id: cat,
        packId: 'data/asset_standards',
        detail: `Duplicate <cat> prefix "${prefix}"`,
      });
    } else {
      seenPrefixes.add(prefix);
    }
  }

  if (!Array.isArray(entryIdSpec.allowedScopeCodes) || entryIdSpec.allowedScopeCodes.length === 0) {
    errors.push({
      rule: 'canonical_naming_invalid_schema',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: 'entryIdSpec.allowedScopeCodes must be a non-empty array',
    });
  }
  if (!Array.isArray(entryIdSpec.semanticWordAllowlist) || entryIdSpec.semanticWordAllowlist.length === 0) {
    errors.push({
      rule: 'canonical_naming_invalid_schema',
      id: 'canonical_naming.v1.json',
      packId: 'data/asset_standards',
      detail: 'entryIdSpec.semanticWordAllowlist must be a non-empty array',
    });
  }

  compileRegex(entryIdSpec.newAssetPattern, '', null, errors, 'entryIdSpec.newAssetPattern');
  compileRegex(entryIdSpec.forbiddenNewAssetPrefixRegex, 'i', null, errors, 'entryIdSpec.forbiddenNewAssetPrefixRegex');
  compileRegex(
    data.packAndFileSpec?.forbiddenNewFilenamePrefixRegex,
    'i',
    null,
    errors,
    'packAndFileSpec.forbiddenNewFilenamePrefixRegex'
  );

  const forbiddenIdVersionRe = compileRegex(
    entryIdSpec.forbiddenVersionTokenRegex,
    'i',
    DEFAULT_FORBIDDEN_ID_VERSION_RE,
    errors,
    'entryIdSpec.forbiddenVersionTokenRegex'
  );
  const forbiddenDisplayVersionRe = compileRegex(
    data.displayNameRules?.forbiddenVersionTagRegex,
    '',
    DEFAULT_FORBIDDEN_VERSION_TAG_RE,
    errors,
    'displayNameRules.forbiddenVersionTagRegex'
  );
  const forbiddenDisplayDimensionRe = compileRegex(
    data.displayNameRules?.forbiddenDimensionRegex,
    'i',
    DEFAULT_FORBIDDEN_DIMENSION_RE,
    errors,
    'displayNameRules.forbiddenDimensionRegex'
  );

  const grandfatheredVersionedIds = new Set(
    Array.isArray(entryIdSpec.grandfatheredVersionedEntryIds)
      ? entryIdSpec.grandfatheredVersionedEntryIds.filter((x) => typeof x === 'string' && x.length > 0)
      : []
  );

  const enforcement = data.singleVersionEnforcement || {};
  for (const flag of [
    'requireZeroDualVariants',
    'requireZeroStyleVariants',
    'requireZeroVariantB',
    'requireZeroLegacyWeldedFallback',
    'requireEmptyMergeTraitsPending',
  ]) {
    if (enforcement[flag] !== true) {
      errors.push({
        rule: 'canonical_naming_enforcement_disabled',
        id: 'canonical_naming.v1.json',
        packId: 'data/asset_standards',
        detail: `singleVersionEnforcement.${flag} must be true`,
      });
    }
  }

  const outfitExemptIds = new Set(
    Array.isArray(enforcement.outfitShowcaseExemptions)
      ? enforcement.outfitShowcaseExemptions
      : ['race_steppe_nomad_human']
  );

  return {
    data,
    categoryPrefixes,
    grandfatheredVersionedIds,
    forbiddenIdVersionRe,
    forbiddenDisplayVersionRe,
    forbiddenDisplayDimensionRe,
    outfitExemptIds,
  };
}

function loadAndValidateAllowlist(errors) {
  if (!fs.existsSync(ALLOWLIST_PATH)) {
    errors.push({
      rule: 'single_version_registry_missing',
      id: 'single_version_merge_traits_pending.json',
      packId: 'data/asset_standards',
      detail: 'Missing required file data/asset_standards/single_version_merge_traits_pending.json',
    });
    return { pendingIds: new Set(), outfitExemptIds: new Set(['race_steppe_nomad_human']) };
  }
  const raw = JSON.parse(fs.readFileSync(ALLOWLIST_PATH, 'utf8'));
  const pendingList = Array.isArray(raw.mergeTraitsPending) ? raw.mergeTraitsPending : [];
  if (pendingList.length > 0) {
    errors.push({
      rule: 'merge_traits_pending_non_empty',
      id: 'single_version_merge_traits_pending.json',
      packId: 'data/asset_standards',
      detail: `mergeTraitsPending must be empty (0 pending), found ${pendingList.length}`,
    });
  }
  const pendingIds = new Set(pendingList.map((item) => item?.id).filter(Boolean));
  const outfitExemptIds = new Set(raw.outfitShowcaseExemptions || ['race_steppe_nomad_human']);
  return { pendingIds, outfitExemptIds };
}

function validateAliasRegistry(catalogIds, errors) {
  if (!fs.existsSync(ALIASES_PATH)) {
    errors.push({
      rule: 'alias_registry_missing',
      id: 'asset_id_aliases.v1.json',
      packId: 'data/asset_standards',
      detail: 'Missing required file data/asset_standards/asset_id_aliases.v1.json',
    });
    return { aliasCount: 0 };
  }
  let rawText;
  let data;
  try {
    rawText = fs.readFileSync(ALIASES_PATH, 'utf8');
    data = JSON.parse(rawText);
  } catch (err) {
    errors.push({
      rule: 'alias_registry_parse_error',
      id: 'asset_id_aliases.v1.json',
      packId: 'data/asset_standards',
      detail: `Failed to parse asset_id_aliases.v1.json: ${err.message}`,
    });
    return { aliasCount: 0 };
  }

  if (SPACED_MIDDOT_RE.test(rawText) || EMOJI_RE.test(rawText)) {
    errors.push({
      rule: 'alias_registry_hygiene',
      id: 'asset_id_aliases.v1.json',
      packId: 'data/asset_standards',
      detail: 'asset_id_aliases.v1.json must contain zero spaced middots and zero emoji',
    });
  }

  const aliases = data?.aliases;
  if (!aliases || typeof aliases !== 'object' || Array.isArray(aliases)) {
    errors.push({
      rule: 'alias_registry_invalid_schema',
      id: 'asset_id_aliases.v1.json',
      packId: 'data/asset_standards',
      detail: 'asset_id_aliases.v1.json must define an "aliases" object map',
    });
    return { aliasCount: 0 };
  }

  const aliasKeys = Object.keys(aliases);
  for (const aliasId of aliasKeys) {
    const rec = aliases[aliasId];
    const canonicalId = typeof rec === 'string' ? rec : rec?.canonicalId;
    if (typeof canonicalId !== 'string' || !canonicalId.trim()) {
      errors.push({
        rule: 'alias_missing_canonical_id',
        id: aliasId,
        packId: 'data/asset_standards',
        detail: `Alias "${aliasId}" is missing a valid canonicalId`,
      });
      continue;
    }
    if (canonicalId === aliasId) {
      errors.push({
        rule: 'alias_self_reference',
        id: aliasId,
        packId: 'data/asset_standards',
        detail: `Alias "${aliasId}" cannot reference itself`,
      });
      continue;
    }
    if (!catalogIds.has(canonicalId)) {
      errors.push({
        rule: 'alias_canonical_not_in_catalog',
        id: aliasId,
        packId: 'data/asset_standards',
        detail: `Alias "${aliasId}" points to canonicalId "${canonicalId}" which does not exist in loadAssetCatalog()`,
      });
    }

    // Cycle detection across alias chains
    const visited = new Set([aliasId]);
    let cur = canonicalId;
    while (Object.prototype.hasOwnProperty.call(aliases, cur)) {
      if (visited.has(cur)) {
        errors.push({
          rule: 'alias_cycle_detected',
          id: aliasId,
          packId: 'data/asset_standards',
          detail: `Cycle detected in asset_id_aliases.v1.json starting at "${aliasId}" -> "${cur}"`,
        });
        break;
      }
      visited.add(cur);
      const nextRec = aliases[cur];
      cur = typeof nextRec === 'string' ? nextRec : nextRec?.canonicalId;
      if (typeof cur !== 'string' || !cur) break;
    }
  }

  return { aliasCount: aliasKeys.length };
}

export async function runSingleVersionNamingGate() {
  await ensureThreeRuntime();
  const { loadAssetCatalog } = await import('./lib/asset-catalog.mjs');
  const { descriptors } = await loadAssetCatalog();

  const errors = [];
  const canonicalSpec = loadAndValidateCanonicalNaming(errors);
  const { pendingIds, outfitExemptIds: allowlistOutfitExemptIds } = loadAndValidateAllowlist(errors);
  const outfitExemptIds = new Set([...allowlistOutfitExemptIds, ...canonicalSpec.outfitExemptIds]);

  const catalogIds = new Set();
  const observedCategories = new Set();
  for (const pack of descriptors) {
    for (const entry of pack.entries || []) {
      if (entry?.id) catalogIds.add(entry.id);
      if (entry?.category) observedCategories.add(entry.category);
    }
  }

  // Verify every observed runtime category has a <cat> prefix in canonical_naming.v1.json
  for (const cat of observedCategories) {
    if (!Object.prototype.hasOwnProperty.call(canonicalSpec.categoryPrefixes, cat)) {
      errors.push({
        rule: 'canonical_naming_missing_category_prefix',
        id: cat,
        packId: 'data/asset_standards',
        detail: `Runtime category "${cat}" is missing from canonical_naming.v1.json entryIdSpec.categoryPrefixes`,
      });
    }
  }

  // Validate alias registry against live catalog IDs
  const { aliasCount } = validateAliasRegistry(catalogIds, errors);

  let totalEntries = 0;
  let allowlistedPendingDualCount = 0;
  let grandfatheredVersionedIdCount = 0;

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
        if (outfitExemptIds.has(id)) {
          // Explicit modular outfit showcase exemption only
        } else if (pendingIds.has(id)) {
          allowlistedPendingDualCount += 1;
        } else {
          errors.push({
            rule: 'multi_version_exposed',
            id,
            packId,
            detail: 'Entry exposes styleVariants / variantB / hasDualVariant (single-version policy requires 0 dual variants)',
          });
        }
      }

      // 2. Explicit version/variant token in entry.id check
      if (canonicalSpec.forbiddenIdVersionRe.test(id)) {
        if (canonicalSpec.grandfatheredVersionedIds.has(id)) {
          grandfatheredVersionedIdCount += 1;
        } else {
          errors.push({
            rule: 'forbidden_versioned_entry_id',
            id,
            packId,
            detail: `Entry ID "${id}" contains a forbidden version/variant token (_v2.._v9, _legacy, _variant, _alt) and is not grandfathered`,
          });
        }
      }

      // 3. Missing Chinese display name check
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

      // 4. Forbidden version tags & (Xm) dimension suffixes
      if (canonicalSpec.forbiddenDisplayVersionRe.test(name) || canonicalSpec.forbiddenDisplayVersionRe.test(nameEn)) {
        errors.push({
          rule: 'forbidden_version_tag',
          id,
          packId,
          name,
          nameEn,
        });
      }
      if (canonicalSpec.forbiddenDisplayDimensionRe.test(name) || canonicalSpec.forbiddenDisplayDimensionRe.test(nameEn)) {
        errors.push({
          rule: 'forbidden_dimension_suffix',
          id,
          packId,
          name,
          nameEn,
        });
      }

      // 5. Spaced middle-dot and emoji hygiene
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
    aliasCount,
    grandfatheredVersionedIdCount,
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
      `[check-single-version-naming] PASS (${result.totalEntries} entries checked, 0 errors, ${result.aliasCount} aliases valid, ${result.grandfatheredVersionedIdCount} grandfathered versioned ID, ${result.allowlistedPendingDualCount}/${result.allowlistedPendingDualExpected} pending dual)`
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
