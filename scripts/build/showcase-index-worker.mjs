/**
 * @file scripts/build/showcase-index-worker.mjs
 * Worker-thread (and direct-call) descriptor extractor for Track C asset packs.
 * Reads each assigned pack via the canonical `readDescriptor()` loader without
 * pulling browser-only APIs, extracts compact metadata for `asset-viewer.html`,
 * and optionally runs the existing 1-rep-per-pack + Audit-12 LOD2 probe only
 * for packs that still report `v1_legacy` static tiers.
 */

import { parentPort, workerData } from 'node:worker_threads';
import { readDescriptor } from '../../src/core/asset_runtime/PackSources.js';
import {
  CAPABILITY_FLAGS,
  classifyEntryCapabilities,
} from '../../src/dev/showcase/PreviewCapabilities.js';

export const AUDIT_12_IDS = new Set([
  'c7_life_redspot_brook_trout',
  'c7_life_goldwhisker_river_carp',
  'c6_homeland_human_birch_farmhouse',
  'c6_guild_bounty_board_hall',
  'c6_mhe_cragback_lizard',
  'c7_apex_frostwing_icedrake',
  'c6_mhg_wep_frosthorn_greatsword',
  'c1_furn_oak_abacus_shop_counter',
  'c6_home_willow_fish_creel',
  'c6_feast_smoked_salmon_platter',
  'c7_cloth_cape_crimson_velvet',
  'c6_mnt_dapple_saddle_horse',
]);

export function classifyStaticTierCode(entry, pack, manifestRec) {
  const candidates = [
    entry?.craftTier,
    entry?.craftMeta?.craftTier,
    entry?.metadata?.craftTier,
    pack?.craftTier,
    pack?.craftMeta?.craftTier,
    manifestRec?.craftTier,
  ];
  if (candidates.includes('v3_mastercraft')) return 2;
  for (const val of candidates) {
    if (typeof val === 'string' && val.toLowerCase() === 'v2_sculpted') {
      return 1;
    }
  }
  if (
    entry?.craftMeta?.hasBakedAO === true ||
    entry?.hasBakedAO === true ||
    pack?.craftMeta?.hasBakedAO === true ||
    pack?.hasBakedAO === true
  ) {
    return 1;
  }
  return 0;
}

/**
 * Extract lightweight catalog rows for a single pack manifest record.
 *
 * @param {object} rec
 * @param {{ probeLegacy?: boolean }} [options]
 */
export async function extractPackIndexRecord(rec, options = {}) {
  const probeLegacy = options.probeLegacy !== false;
  const pack = await readDescriptor(rec);
  const rawEntries = Array.isArray(pack.entries) ? pack.entries : [];
  const rows = new Array(rawEntries.length);

  let hasLegacyVisual = false;
  for (let i = 0; i < rawEntries.length; i += 1) {
    const entry = rawEntries[i];
    const id = String(entry?.id || '');
    const name = typeof entry?.name === 'string' ? entry.name : '';
    const nameEn = typeof entry?.nameEn === 'string' ? entry.nameEn : '';
    const category = typeof entry?.category === 'string' ? entry.category : '';
    const tier = classifyStaticTierCode(entry, pack, rec);
    const hasBuildVisual = typeof entry?.buildVisual === 'function';
    const tags = Array.isArray(entry?.tags)
      ? entry.tags.map((t) => String(t).trim()).filter(Boolean)
      : [];
    const cap = classifyEntryCapabilities(rec.packId, entry, { hasBakedAO: tier !== 0 });
    if (tier === 0 && hasBuildVisual) hasLegacyVisual = true;
    rows[i] = {
      id,
      name: name === id ? '' : name,
      nameEn,
      category,
      tier,
      hasBakedAO: tier !== 0,
      hasBuildVisual,
      capabilityFlags: cap.flags,
      replacementSystem: cap.replacementSystem,
      tags,
    };
  }

  // Match AssetMuseumViewer._probePackCraftTiers() semantics at build time so
  // clicking v2/v1 filters in the browser never downloads all 104 pack chunks.
  if (probeLegacy && hasLegacyVisual) {
    const targets = [];
    let repAdded = false;
    for (let i = 0; i < rawEntries.length; i += 1) {
      const entry = rawEntries[i];
      if (typeof entry?.buildVisual !== 'function') continue;
      if (AUDIT_12_IDS.has(rows[i].id)) {
        targets.push(i);
      } else if (!repAdded && rows[i].tier === 0) {
        targets.push(i);
        repAdded = true;
      }
    }

    let packDetectedV2 = false;
    for (const idx of targets) {
      const entry = rawEntries[idx];
      let handle = null;
      try {
        handle = entry.buildVisual({ lodLevel: 2 });
        const root = handle?.object3D || handle?.root || handle?.group || handle;
        const runtimeTier = String(
          handle?.craftTier || root?.craftTier || root?.userData?.craftTier || ''
        ).toLowerCase();
        const isV3 = runtimeTier === 'v3_mastercraft';
        const isV2 =
          isV3 ||
          runtimeTier === 'v2_sculpted' ||
          Boolean(handle?.stats?.hasBakedAO || root?.stats?.hasBakedAO || root?.userData?.hasBakedAO);
        if (isV2) {
          rows[idx].tier = isV3 ? 2 : Math.max(rows[idx].tier, 1);
          rows[idx].hasBakedAO = true;
          rows[idx].capabilityFlags |= CAPABILITY_FLAGS.HAS_BAKED_AO;
          if (!AUDIT_12_IDS.has(rows[idx].id)) packDetectedV2 = true;
        }
      } catch {
        // Leave static tier intact when a pack entry cannot build at LOD2.
      } finally {
        try {
          handle?.dispose?.();
        } catch {
          // Ignore disposal errors from legacy handles.
        }
      }
    }

    if (packDetectedV2) {
      for (let i = 0; i < rows.length; i += 1) {
        if (rows[i].hasBuildVisual && !AUDIT_12_IDS.has(rows[i].id)) {
          if (rows[i].tier < 2) rows[i].tier = 1;
          rows[i].hasBakedAO = true;
          rows[i].capabilityFlags |= CAPABILITY_FLAGS.HAS_BAKED_AO;
        }
      }
    }
  }

  return {
    packId: rec.packId,
    domain: rec.domain,
    entries: rows,
  };
}

if (parentPort) {
  const probeLegacy = workerData?.probeLegacy !== false;
  parentPort.on('message', async (msg) => {
    if (!msg || msg.type === 'shutdown') {
      parentPort.close();
      return;
    }
    if (msg.type === 'extract') {
      try {
        const result = await extractPackIndexRecord(msg.record, { probeLegacy });
        parentPort.postMessage({ type: 'ok', jobId: msg.jobId, result });
      } catch (err) {
        parentPort.postMessage({
          type: 'error',
          jobId: msg.jobId,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  });
}
