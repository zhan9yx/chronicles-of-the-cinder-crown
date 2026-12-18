#!/usr/bin/env node
/**
 * @file scripts/export/bake-hlod.mjs
 * Megacity HLOD baker (`cluster(parts, visibilityCells) -> RingManifest`)
 * separating static batched facade clusters from dynamic gates/bridges,
 * enforcing single interactive identity across rings, preserving author LOD0,
 * and attaching destruction invalidation scopes (Blueprint §3.5 Seat 408B).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  HLOD_RINGS,
  buildVisibilityCells,
  verifyViewConeVisibility,
} from './lib/visibility-cells.mjs';
import {
  buildSkylineProxy,
  computeDistributionStats,
  measureSilhouetteError,
} from './lib/skyline-proxy.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');

export const DYNAMIC_PART_KINDS = Object.freeze(
  new Set([
    'dynamic_gate',
    'gate',
    'drawbridge',
    'bridge_dynamic',
    'sluice',
    'ship_lock_gate',
    'hydro_rotor',
  ])
);

function isDynamicPart(part) {
  if (part?.isDynamic === true) return true;
  const kind = String(part?.kind || '').trim().toLowerCase();
  return DYNAMIC_PART_KINDS.has(kind);
}

/**
 * Core Blueprint §3.5 408B API:
 * Clusters city parts against PVS visibility cells into a canonical `RingManifest`.
 *
 * Invariants:
 * - Static repeated faces batch per `(cellId, materialGroup)` for Ring 1/2.
 * - Dynamic gates, drawbridges, and ship locks are strictly isolated in `dynamicGroups`.
 * - Author LOD0 is preserved untouched (`lod0Preserved: true`).
 * - Every interactive object carries exactly ONE `interactiveIdentityId` across rings.
 * - Every cluster & proxy carries explicit `sources` and `invalidationScope`.
 */
export function cluster(parts = [], visibilityCells = [], options = {}) {
  const cellByZone = new Map();
  const cellById = new Map();
  for (const cell of visibilityCells) {
    cellById.set(cell.cellId, cell);
    if (cell.zoneId) cellByZone.set(cell.zoneId, cell);
  }

  const staticBucketMap = new Map(); // "cellId::matGroup" -> Array<part>
  const dynamicGroups = [];
  const identityRegistry = new Map(); // interactiveIdentityId -> { partIds, rings }
  const errors = [];

  for (const part of parts) {
    const partId = String(part?.id || '').trim();
    if (!partId) {
      errors.push({ code: 'EMPTY_PART_ID', reason: 'part id cannot be empty' });
      continue;
    }

    const identityId = String(part.interactiveIdentityId || partId);
    if (identityRegistry.has(identityId)) {
      const existing = identityRegistry.get(identityId);
      if (existing.partId !== partId && existing.isInteractive && part.isInteractive !== false) {
        errors.push({
          code: 'DUPLICATE_INTERACTIVE_IDENTITY',
          identityId,
          reason: `interactive identity '${identityId}' duplicated across parts '${existing.partId}' and '${partId}'`,
        });
      }
    } else {
      identityRegistry.set(identityId, {
        partId,
        interactiveIdentityId: identityId,
        isInteractive: part.isInteractive !== false,
        rings: [0, 1, 2, 3],
      });
    }

    const resolvedCell =
      cellById.get(part.cellId) ||
      cellByZone.get(part.zoneId) ||
      visibilityCells[0] || { cellId: 'pvs_default', zoneId: part.zoneId || 'default' };

    if (isDynamicPart(part)) {
      dynamicGroups.push({
        groupId: `dyn_${partId}`,
        cellId: resolvedCell.cellId,
        zoneId: resolvedCell.zoneId,
        partId,
        interactiveIdentityId: identityId,
        kind: String(part.kind || 'dynamic_gate'),
        batchedWithStatic: false,
        lod0Preserved: true,
        invalidationScope: {
          cellIds: [resolvedCell.cellId],
          partIds: [partId],
          dependentStaticClusters: [],
        },
      });
      continue;
    }

    const matGroup = String(part.materialGroup || 'stone_masonry');
    const bucketKey = `${resolvedCell.cellId}::${matGroup}`;
    if (!staticBucketMap.has(bucketKey)) {
      staticBucketMap.set(bucketKey, {
        cellId: resolvedCell.cellId,
        zoneId: resolvedCell.zoneId,
        materialGroup: matGroup,
        parts: [],
      });
    }
    staticBucketMap.get(bucketKey).parts.push({ ...part, interactiveIdentityId: identityId });
  }

  const staticClusters = [];
  for (const key of Array.from(staticBucketMap.keys()).sort()) {
    const bucket = staticBucketMap.get(key);
    const sourceIds = bucket.parts.map((p) => p.id).sort();
    const interactiveIds = bucket.parts.map((p) => p.interactiveIdentityId).sort();
    const totalFaces = bucket.parts.reduce((acc, p) => acc + Math.max(12, Number(p.faceCount || 120)), 0);
    // Repeated static faces merge by ~65% when baked to Ring 2 HLOD.
    const batchedFaceCount = Math.max(12, Math.round(totalFaces * 0.35));
    const proxyBytes = batchedFaceCount * 24;

    staticClusters.push({
      clusterId: `hlod_${bucket.cellId}_${bucket.materialGroup}`,
      ring: 2,
      cellId: bucket.cellId,
      zoneId: bucket.zoneId,
      materialGroup: bucket.materialGroup,
      lod0Preserved: true,
      sourcePartCount: sourceIds.length,
      sources: sourceIds,
      interactiveIdentityIds: interactiveIds,
      originalFaceCount: totalFaces,
      batchedFaceCount,
      proxyBytes,
      invalidationScope: {
        cellIds: [bucket.cellId],
        sourceIds,
        affectedRings: [1, 2],
      },
    });
  }

  const skylineProxies = [];
  if (Array.isArray(options.landmarks)) {
    for (const lm of options.landmarks) {
      skylineProxies.push(buildSkylineProxy(lm, 3));
    }
  }

  return {
    ok: errors.length === 0,
    schemaVersion: '408b.ring_manifest.v1',
    lod0Preserved: true,
    rings: HLOD_RINGS,
    visibilityCellCount: visibilityCells.length,
    staticClusters,
    dynamicGroups,
    skylineProxies,
    uniqueInteractiveIdentityCount: identityRegistry.size,
    errors,
  };
}

/**
 * Loads the pilot megacity metrics (`site_plan_metrics.json`) and bakes a full
 * deterministic HLOD `RingManifest`, PVS visibility report, and silhouette/byte
 * distribution telemetry.
 */
export function bakePilotCityHlod(repoRoot = DEFAULT_REPO_ROOT) {
  const metricsPath = path.join(repoRoot, 'docs', 'city_bibles', 'pilot', 'site_plan_metrics.json');
  const metrics = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
  const districts = metrics.districts || [];
  const landmarks = metrics.landmarks || [];
  const viewCones = metrics.viewCones || [];

  const visibilityCells = buildVisibilityCells(districts, landmarks, viewCones);

  // Convert all 20 pilot landmarks into HLOD input parts (marking Sea Gate / Ship Locks / Drawbridge as dynamic).
  const parts = landmarks.map((lm) => {
    const nameLc = String(lm.nameEn || '').toLowerCase();
    const isDynamic =
      nameLc.includes('lock') ||
      nameLc.includes('gate') ||
      nameLc.includes('bridge') ||
      nameLc.includes('mill');
    return {
      id: lm.id,
      interactiveIdentityId: lm.id,
      zoneId: lm.zoneId,
      kind: isDynamic ? 'dynamic_gate' : 'static_landmark',
      isDynamic,
      materialGroup: lm.tierId === 'Tier 0' ? 'harbor_ashlar' : 'citadel_limestone',
      faceCount: Math.round(
        (Number(lm.envelopeM?.w ?? 10) + Number(lm.envelopeM?.d ?? 10)) *
          Number(lm.envelopeM?.h ?? 10) *
          0.5
      ),
    };
  });

  const manifest = cluster(parts, visibilityCells, { landmarks });
  const viewVisibility = verifyViewConeVisibility(viewCones, landmarks);

  const silhouetteChecks = manifest.skylineProxies.map((proxy) => {
    const lm = landmarks.find((item) => item.id === proxy.sourceRef.landmarkId);
    const vc = viewCones.find((v) => v.targetLandmarkId === lm.id) || null;
    return measureSilhouetteError(lm, proxy, vc);
  });

  const silhouetteErrorDist = computeDistributionStats(
    silhouetteChecks.map((c) => c.silhouetteErrorPct)
  );
  const proxyBytesDist = computeDistributionStats(
    manifest.skylineProxies.map((p) => p.proxyBytes)
  );

  return {
    ok: manifest.ok && silhouetteChecks.every((c) => c.ok),
    cityId: metrics.cityId,
    manifest,
    visibilityCells,
    viewVisibility,
    silhouetteChecks,
    distributions: {
      silhouetteErrorPct: silhouetteErrorDist,
      proxyBytes: proxyBytesDist,
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const res = bakePilotCityHlod(DEFAULT_REPO_ROOT);
  process.stdout.write(
    `[408B] ok=${res.ok} cells=${res.visibilityCells.length} staticClusters=${res.manifest.staticClusters.length} dynamicGroups=${res.manifest.dynamicGroups.length} proxies=${res.manifest.skylineProxies.length}\n`
  );
  process.exit(res.ok ? 0 : 1);
}
