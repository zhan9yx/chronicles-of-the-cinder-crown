/**
 * @file scripts/export/compile-city-plan.mjs
 * Seat 406A: Compiles `site_plan_metrics.json` + world cards into a deterministic
 * `CityPlan{cityId,rev,anchor,terraces,districts,axes,viewCones,plots,water,entryClass}`.
 * Enforces the co-creation gate: unsigned drafts emit neutral greybox + parameters only
 * without locking canonical lore.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CITY_GRAMMAR_VERSION,
  canonicalJson,
  sha256Hex,
  toGodotCoord,
  validateSitePlanMetrics,
  buildStreetNames,
  computeServiceRadii,
  computePortAndTaxFlow,
  classifyEntryDepth,
} from './lib/city-grammar.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_METRICS_PATH = path.join(
  REPO_ROOT,
  'docs/city_bibles/pilot/site_plan_metrics.json'
);
export const CITY_PLAN_SCHEMA_VERSION = '406a.v1';

export function loadPilotSitePlanMetrics(metricsPath = DEFAULT_METRICS_PATH) {
  return JSON.parse(fs.readFileSync(path.resolve(metricsPath), 'utf8'));
}

/**
 * Blueprint §3.5 406A primary entry point:
 * compile_city(approvedPlan, cards, options) -> CityPlan
 *
 * Determinism guarantee: fixed hub site plans produce identical geometry,
 * anchors, terraces, districts, axes, viewCones, plots, water, entryClass,
 * and planDigest regardless of `options.worldSeed`.
 */
export function compile_city(approvedPlan, cards = [], options = {}) {
  const planInput = approvedPlan || loadPilotSitePlanMetrics();
  const validation = validateSitePlanMetrics(planInput);
  if (!validation.ok) {
    const err = new Error(
      `City plan pre-flight validation failed (${validation.errors.length} errors): ${validation.errors
        .map((e) => e.code)
        .join(', ')}`
    );
    err.validation = validation;
    throw err;
  }

  // Co-creation gate: unsigned drafts emit neutral greybox + quantitative parameters only
  const isSignedOff =
    planInput.status === 'SIGNED_OFF' && Boolean(options.visualSignoff ?? planInput.visualSignoff);
  const buildMode = isSignedOff ? 'canonical_city' : 'neutral_greybox';
  const canonicalLoreLocked = isSignedOff;

  const anchor = {
    originM: [...planInput.coordinateSystem.originM],
    godotOriginM: toGodotCoord(planInput.coordinateSystem.originM),
    coreDomainM: { ...planInput.coordinateSystem.coreDomainM },
    baseVoxelSizeM: planInput.voxelAndModularGrid.baseVoxelSizeM,
    structuralBayM: planInput.voxelAndModularGrid.structuralBayM,
  };

  const terraces = planInput.tiers.map((t) => ({
    tierId: t.tierId,
    index: t.index,
    datumYM: t.datumYM,
    elevationRangeM: [...t.elevationRangeM],
    walkableDeckRangeM: [...t.walkableDeckRangeM],
    interTierRetainingWallToNextM: [...t.interTierRetainingWallToNextM],
    maxLocalSlopeDeg: t.stairTransitionToNext?.maxLocalSlopeDeg ?? 26.57,
    effectiveSpineSlopeDeg: t.stairTransitionToNext?.effectiveSpineSlopeDeg ?? 14.04,
  }));

  const districts = planInput.districts.map((d) => ({
    zoneId: d.zoneId,
    nameEn: d.nameEn,
    nameZh: d.nameZh,
    tiers: [...d.tiers],
    elevationBandM: [...d.elevationBandM],
    boundsM: { ...d.boundsM },
    exclusionZoneIds: [...(d.exclusionZoneIds || [])],
    buildableLandAreaM2: d.areaBreakdownM2.buildableLandAreaM2,
    plotDistribution: { ...d.plotDistribution },
    dominantKits: [...(d.dominantKits || [])],
    landmarkIds: [...(d.landmarkIds || [])],
  }));

  const spine = planInput.ceremonialSpineRoute;
  const axes = {
    ceremonialSpine: {
      continuousWalkNoTeleport: Boolean(spine.continuousWalkNoTeleport),
      harborToCivicHallWalkLengthM: spine.harborToCivicHallWalkLengthM,
      harborToKeepWalkLengthM: spine.harborToKeepWalkLengthM,
      waypoints: spine.waypoints.map((wp) => ({
        seq: wp.seq,
        label: wp.label,
        nearLandmarkId: wp.nearLandmarkId,
        coordM: [...wp.coordM],
        godotCoordM: toGodotCoord(wp.coordM),
      })),
    },
    streetHierarchy: buildStreetNames(planInput),
  };

  const viewCones = (planInput.viewCones || []).map((vc) => ({
    id: vc.id,
    nameZh: vc.nameZh,
    cameraCoordM: [...vc.cameraCoordM],
    godotCameraCoordM: toGodotCoord(vc.cameraCoordM),
    targetLandmarkId: vc.targetLandmarkId,
    purpose: vc.purpose,
  }));

  const plots = planInput.landmarks.map((lm) => ({
    id: lm.id,
    zoneId: lm.zoneId,
    tierId: lm.tierId,
    centerCoordM: { ...lm.centerCoordM },
    godotCenterCoordM: toGodotCoord(lm.centerCoordM),
    envelopeM: { ...lm.envelopeM },
    footprintBoundsM: { ...lm.footprintBoundsM },
    peakElevationYM: lm.peakElevationYM,
    kits: [...(lm.kits || [])],
    interiorDepth: lm.interiorDepth,
    viewpointAnchors: [...(lm.viewpointAnchors || [])],
    greyboxOnly: !isSignedOff,
  }));

  const water = {
    zeroBakedStaticWaterRule: Boolean(planInput.hydraulicNetwork.zeroBakedStaticWaterRule),
    allBuiltContainersStartDry: Boolean(planInput.hydraulicNetwork.allBuiltContainersStartDry),
    gravityCascadeBranches: planInput.hydraulicNetwork.gravityCascadeBranches.map((b) => ({
      branchId: b.branchId,
      nodes: b.nodes.map((n) => ({ ...n })),
    })),
    totalFluidContainers: planInput.landmarks.reduce(
      (sum, lm) => sum + (lm.hydraulicSlots?.fluidContainers?.length || 0),
      0
    ),
    totalHydroRotors: planInput.landmarks.reduce(
      (sum, lm) => sum + (lm.hydraulicSlots?.hydroRotors?.length || 0),
      0
    ),
  };

  const entryClass = classifyEntryDepth(planInput);
  const serviceRadii = computeServiceRadii(planInput);
  const portAndTaxFlow = computePortAndTaxFlow(planInput);

  // World cards are attached as non-mutating reference IDs (sorted deterministically)
  const linkedWorldCardIds = Array.isArray(cards)
    ? cards
        .map((c) => (typeof c === 'string' ? c : c?.id || c?.cardId || ''))
        .filter(Boolean)
        .sort()
    : [];

  const corePayload = {
    schemaVersion: CITY_PLAN_SCHEMA_VERSION,
    grammarVersion: CITY_GRAMMAR_VERSION,
    cityId: planInput.cityId,
    rev: `${planInput.schemaVersion}.${planInput.updatedAt || '2026-12-18'}`,
    status: planInput.status,
    buildMode,
    canonicalLoreLocked,
    canonWriteAllowed: isSignedOff,
    anchor,
    terraces,
    districts,
    axes,
    viewCones,
    plots,
    water,
    entryClass,
    serviceRadii,
    portAndTaxFlow,
    linkedWorldCardIds,
  };

  const planDigest = sha256Hex(canonicalJson(corePayload));
  return {
    ...corePayload,
    planDigest,
  };
}

export const compileCity = compile_city;
