#!/usr/bin/env node
/**
 * @file scripts/export/convert-water-layouts.mjs
 * Water-layout converter and `surveyLiquid(entry, parts) -> Candidate[]`
 * pipeline (Blueprint §3.5 Seat 402B).
 *
 * Merges `waterLayout`, `waterFeatures`, `cavities`, `fluidContainers`,
 * `fluidSources`, `hydroRotors`, and semantic part liquid evidence. Preserves
 * original assets, emits reversible strip masks + material/opening tables,
 * classifies every candidate into `{dry, removable, ambiguous, leak, recipe}`,
 * and enforces activation strictly for certified closed shells with
 * `initialMass === 0`.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classifyLiquidEvidence,
  surveyCavity3D,
  surveyMultiPoolCavity,
} from './lib/cavity-survey.mjs';
import {
  createFluidContainer,
  createFluidSource,
  createHydroRotor,
  normalizePort,
  validateFluidTopology,
} from './lib/fluid-ports.mjs';

const __filename = fileURLToPath(import.meta.url);

export const CANDIDATE_CLASSES = Object.freeze([
  'dry',
  'removable',
  'ambiguous',
  'leak',
  'recipe',
]);

function pickMatterFillFields(source) {
  const out = {};
  if (typeof source?.defaultRecipe === 'string' && source.defaultRecipe.trim().length > 0) {
    out.defaultRecipe = source.defaultRecipe.trim();
  }
  if (typeof source?.matterFillRole === 'string' && source.matterFillRole.trim().length > 0) {
    out.matterFillRole = source.matterFillRole.trim();
  }
  if (typeof source?.cavityShape === 'string' && source.cavityShape.trim().length > 0) {
    out.cavityShape = source.cavityShape.trim().toLowerCase();
  }
  return out;
}

function polygonAreaXZ(outlineXZ) {
  if (!Array.isArray(outlineXZ) || outlineXZ.length < 3) return 0;
  let area = 0;
  for (let i = 0; i < outlineXZ.length; i += 1) {
    const [x1, z1] = outlineXZ[i];
    const [x2, z2] = outlineXZ[(i + 1) % outlineXZ.length];
    area += x1 * z2 - x2 * z1;
  }
  return Math.abs(area) * 0.5;
}

function buildWaterLayoutVolumeCurve(pool) {
  const areaM2 = polygonAreaXZ(pool.outlineXZ);
  const bottomY = Number.isFinite(pool.bottomY) ? pool.bottomY : 0;
  const rimY = Number.isFinite(pool.rimY) ? pool.rimY : bottomY;
  const depth = Math.max(0, rimY - bottomY);
  if (areaM2 <= 0 || depth <= 0) return [];
  const steps = 4;
  const curve = [];
  for (let i = 1; i <= steps; i += 1) {
    const h = (depth * i) / steps;
    const volumeM3 = Number((areaM2 * h).toFixed(6));
    curve.push({
      levelY: Number((bottomY + h).toFixed(4)),
      heightM: Number(h.toFixed(4)),
      volumeM3,
      capacityLiters: Number((volumeM3 * 1000).toFixed(3)),
      capacityMg: Math.round(volumeM3 * 1_000_000_000),
    });
  }
  return curve;
}

/**
 * Core Blueprint §3.5 402B API:
 * Surveys an asset entry and its part descriptors, returning classified liquid
 * candidates (`dry`, `removable`, `ambiguous`, `leak`, `recipe`) with
 * reversible strip masks, material/opening tables, and certified container DTOs.
 */
export function surveyLiquid(entry, parts = []) {
  const entryId = String(entry?.id || entry?.entryId || 'unknown_entry');
  const candidates = [];
  const seenIds = new Set();

  // 1. Survey explicit 3D voxel cavities (supports multi-tier stacked pools,
  //    linked pools, drain valves, oil troughs, and breached walls).
  if (Array.isArray(entry?.cavities) && entry.cavities.length > 0) {
    for (const cav of entry.cavities) {
      const id = String(cav.id || `${entryId}_cavity_${candidates.length}`);
      seenIds.add(id);

      const allowedKinds = Array.isArray(cav.allowedKinds) && cav.allowedKinds.length > 0
        ? cav.allowedKinds
        : [cav.liquidKind || 'water'];
      const densityKgM3 = allowedKinds.includes('oil') ? 850 : 1000;

      // Multi-pool connected basin check if `pools` array is present on cavity.
      if (Array.isArray(cav.pools) && cav.pools.length > 0 && cav.grid) {
        const poolSurveys = surveyMultiPoolCavity(cav.grid, cav.pools, {
          sealCloseablePorts: cav.sealCloseablePorts !== false,
          densityKgM3,
        });
        for (const ps of poolSurveys) {
          const cid = `${id}:${ps.poolId}`;
          const initialMass = Number.isFinite(cav.initialMass) ? cav.initialMass : 0;
          const isClosed = ps.closedShell === true && initialMass === 0;
          const classification = !ps.closedShell
            ? 'leak'
            : cav.isRecipeSource
              ? 'recipe'
              : 'removable';

          const matterFields = { ...pickMatterFillFields(cav), ...pickMatterFillFields(ps) };
          candidates.push({
            id: cid,
            entryId,
            source: 'cavity_3d_multi_pool',
            classification,
            activatable: isClosed && classification !== 'leak',
            preserveOriginal: true,
            autoPatchAuthorGap: false,
            closedShell: ps.closedShell,
            initialMass: 0,
            declaredInitialMass: initialMass,
            firstLeakPoint: ps.firstLeakPoint,
            firstLeakReason: ps.firstLeakReason,
            maxCapacityLiters: ps.maxCapacityLiters,
            maxCapacityMg: ps.maxCapacityMg,
            volumeCurve: ps.volumeCurve,
            connectedPoolIds: ps.connectedPoolIds,
            allowedKinds,
            ports: (cav.ports || []).map(normalizePort),
            ...matterFields,
            stripMask:
              classification === 'removable'
                ? { reversible: true, targetLayer: cav.legacyLayer || 'static_liquid', voxelCount: ps.reachedVoxels }
                : null,
            fluidContainer: isClosed
              ? createFluidContainer({
                  id: cid,
                  part: cav.part || ps.poolId,
                  interiorSeed: ps.interiorSeed,
                  closedShell: true,
                  volumeCurve: ps.volumeCurve,
                  ports: cav.ports || ['rim'],
                  rim: { y: ps.rimY },
                  initialMass: 0,
                  allowedKinds,
                  ...matterFields,
                })
              : null,
          });
        }
        continue;
      }

      if (cav.grid && Array.isArray(cav.interiorSeed)) {
        const survey = surveyCavity3D(cav.grid, cav.interiorSeed, {
          rimY: cav.rimY,
          sealCloseablePorts: cav.sealCloseablePorts !== false,
          densityKgM3,
        });
        const initialMass = Number.isFinite(cav.initialMass) ? cav.initialMass : 0;
        const isClosed = survey.closedShell === true && initialMass === 0;
        const classification = !survey.closedShell
          ? 'leak'
          : cav.isRecipeSource
            ? 'recipe'
            : 'removable';

        const matterFields = pickMatterFillFields(cav);
        candidates.push({
          id,
          entryId,
          source: 'cavity_3d',
          classification,
          activatable: isClosed && classification !== 'leak',
          preserveOriginal: true,
          autoPatchAuthorGap: false,
          closedShell: survey.closedShell,
          initialMass: 0,
          declaredInitialMass: initialMass,
          firstLeakPoint: survey.firstLeakPoint,
          firstLeakReason: survey.firstLeakReason,
          maxCapacityLiters: survey.maxCapacityLiters,
          maxCapacityMg: survey.maxCapacityMg,
          volumeCurve: survey.volumeCurve,
          connectedPoolIds: [],
          allowedKinds,
          ports: (cav.ports || []).map(normalizePort),
          ...matterFields,
          stripMask:
            classification === 'removable'
              ? { reversible: true, targetLayer: cav.legacyLayer || 'static_liquid', voxelCount: survey.reachedVoxels }
              : null,
          fluidContainer: isClosed
            ? createFluidContainer({
                id,
                part: cav.part || id,
                interiorSeed: cav.interiorSeed,
                closedShell: true,
                volumeCurve: survey.volumeCurve,
                ports: cav.ports || ['rim'],
                rim: { y: survey.rimY },
                initialMass: 0,
                allowedKinds,
                ...matterFields,
              })
            : null,
        });
      }
    }
  }

  // 2. Survey explicit `fluidContainers` declared on the asset entry.
  if (Array.isArray(entry?.fluidContainers)) {
    for (const rawFc of entry.fluidContainers) {
      const fc = createFluidContainer(rawFc);
      if (!fc.id || seenIds.has(fc.id)) continue;
      seenIds.add(fc.id);

      const hasClosedShell = fc.closedShell === true;
      const validZeroMass = fc.initialMass === 0;
      const classification = !hasClosedShell
        ? 'leak'
        : !validZeroMass
          ? 'ambiguous'
          : 'removable';

      const matterFields = pickMatterFillFields(fc);
      candidates.push({
        id: fc.id,
        entryId,
        source: 'fluid_container_spec',
        classification,
        activatable: hasClosedShell && validZeroMass,
        preserveOriginal: true,
        autoPatchAuthorGap: false,
        closedShell: hasClosedShell,
        initialMass: fc.initialMass,
        firstLeakPoint: hasClosedShell ? null : rawFc.firstLeakPoint || null,
        firstLeakReason: hasClosedShell ? null : rawFc.firstLeakReason || 'unclosed_shell_declared',
        volumeCurve: fc.volumeCurve,
        allowedKinds: fc.allowedKinds,
        ports: fc.ports,
        ...matterFields,
        stripMask:
          classification === 'removable'
            ? { reversible: true, targetLayer: 'legacy_static_liquid', containerId: fc.id }
            : null,
        fluidContainer: hasClosedShell && validZeroMass ? fc : null,
      });
    }
  }

  // 3. Survey `waterLayout` (v2 pools & open channel flows).
  if (entry?.waterLayout && typeof entry.waterLayout === 'object') {
    const pools = Array.isArray(entry.waterLayout.pools) ? entry.waterLayout.pools : [];
    for (const pool of pools) {
      const id = String(pool.id || `${entryId}_pool_${candidates.length}`);
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      const isOpenChannel =
        pool.openBoundary === true ||
        id.includes('channel') ||
        id.includes('brook') ||
        id.includes('aqueduct');
      const volumeCurve = buildWaterLayoutVolumeCurve(pool);
      const hasValidDepth = volumeCurve.length > 0;
      const classification = !hasValidDepth
        ? 'dry'
        : isOpenChannel
          ? 'recipe'
          : 'removable';

      const matterFields = pickMatterFillFields(pool);
      candidates.push({
        id,
        entryId,
        source: 'water_layout_v2',
        classification,
        activatable: classification === 'removable' && pool.closedShell !== false,
        preserveOriginal: true,
        autoPatchAuthorGap: false,
        closedShell: !isOpenChannel && pool.closedShell !== false,
        initialMass: 0,
        firstLeakPoint: null,
        firstLeakReason: null,
        volumeCurve,
        allowedKinds: ['water'],
        ports: [normalizePort('rim')],
        ...matterFields,
        stripMask:
          classification === 'removable'
            ? { reversible: true, targetLayer: 'waterLayout', poolId: id }
            : null,
        fluidContainer:
          classification === 'removable' && pool.closedShell !== false
            ? createFluidContainer({
                id,
                part: id,
                closedShell: true,
                volumeCurve,
                ports: ['rim'],
                rim: { y: pool.rimY },
                initialMass: 0,
                allowedKinds: ['water'],
                ...matterFields,
              })
            : null,
      });
    }
  }

  // 4. Survey `waterFeatures` (legacy runtime water strips -> recipe/removable).
  if (Array.isArray(entry?.waterFeatures)) {
    for (let i = 0; i < entry.waterFeatures.length; i += 1) {
      const wf = entry.waterFeatures[i];
      const id = String(wf?.id || `${entryId}_wf_${i}`);
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      const isFlow = wf?.kind === 'cascade' || wf?.kind === 'stream' || wf?.openBoundary === true;
      candidates.push({
        id,
        entryId,
        source: 'water_features',
        classification: isFlow ? 'recipe' : 'removable',
        activatable: false,
        preserveOriginal: true,
        autoPatchAuthorGap: false,
        closedShell: false,
        initialMass: 0,
        firstLeakPoint: null,
        firstLeakReason: null,
        volumeCurve: [],
        allowedKinds: ['water'],
        ports: [],
        stripMask: !isFlow ? { reversible: true, targetLayer: 'waterFeatures', featureId: id } : null,
        fluidContainer: null,
      });
    }
  }

  // 5. Survey `fluidSources` (boundary-condition recipes).
  if (Array.isArray(entry?.fluidSources)) {
    for (const rawSrc of entry.fluidSources) {
      const src = createFluidSource(rawSrc);
      if (!src.id || seenIds.has(src.id)) continue;
      seenIds.add(src.id);
      candidates.push({
        id: src.id,
        entryId,
        source: 'fluid_source_spec',
        classification: 'recipe',
        activatable: Boolean(src.upstream),
        preserveOriginal: true,
        autoPatchAuthorGap: false,
        closedShell: false,
        initialMass: 0,
        firstLeakPoint: null,
        firstLeakReason: null,
        volumeCurve: [],
        allowedKinds: ['water'],
        ports: [],
        stripMask: null,
        fluidSource: src,
      });
    }
  }

  // 6. Survey semantic part evidence (catches blue glass as `dry`, ambiguous hints as `ambiguous`).
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    const id = String(part?.id || `${entryId}_part_${i}`);
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const ev = classifyLiquidEvidence(part);
    if (ev.ambiguous) {
      candidates.push({
        id,
        entryId,
        source: 'part_semantic',
        classification: 'ambiguous',
        activatable: false,
        isolated: true,
        preserveOriginal: true,
        autoPatchAuthorGap: false,
        closedShell: false,
        initialMass: 0,
        firstLeakPoint: null,
        firstLeakReason: null,
        evidence: ev.evidence,
        stripMask: null,
        fluidContainer: null,
      });
    } else if (ev.provenLiquid) {
      const closed = part.closedShell === true;
      const matterFields = pickMatterFillFields(part);
      candidates.push({
        id,
        entryId,
        source: 'part_semantic',
        classification: closed ? 'removable' : 'leak',
        activatable: closed,
        preserveOriginal: true,
        autoPatchAuthorGap: false,
        closedShell: closed,
        initialMass: 0,
        firstLeakPoint: closed ? null : part.firstLeakPoint || null,
        firstLeakReason: closed ? null : part.firstLeakReason || 'unverified_shell_for_part',
        evidence: ev.evidence,
        allowedKinds: [ev.liquidKind || 'water'],
        ...matterFields,
        stripMask: closed
          ? { reversible: true, targetLayer: part.legacyLayer || 'part_liquid', partId: id }
          : null,
        fluidContainer: closed
          ? createFluidContainer({
              id,
              part: id,
              closedShell: true,
              ports: part.ports || ['rim'],
              initialMass: 0,
              allowedKinds: [ev.liquidKind || 'water'],
              ...matterFields,
            })
          : null,
      });
    } else {
      candidates.push({
        id,
        entryId,
        source: 'part_semantic',
        classification: 'dry',
        activatable: false,
        preserveOriginal: true,
        autoPatchAuthorGap: false,
        closedShell: false,
        initialMass: 0,
        firstLeakPoint: null,
        firstLeakReason: null,
        evidence: ev.evidence,
        stripMask: null,
        fluidContainer: null,
      });
    }
  }

  return candidates;
}

/**
 * Full conversion bundle for one asset entry: preserves original, runs
 * `surveyLiquid`, normalizes `hydroRotors`/`fluidSources`, emits reversible
 * strip masks + material/opening tables, and runs fluid topology validation.
 */
export function convertAssetWaterLayouts(entry, parts = []) {
  const candidates = surveyLiquid(entry, parts);
  const fluidContainers = candidates
    .map((c) => c.fluidContainer)
    .filter(Boolean);
  const fluidSources = Array.isArray(entry?.fluidSources)
    ? entry.fluidSources.map(createFluidSource)
    : [];
  const hydroRotors = Array.isArray(entry?.hydroRotors)
    ? entry.hydroRotors.map(createHydroRotor)
    : [];

  const stripMasks = candidates
    .filter((c) => c.stripMask !== null)
    .map((c) => ({ candidateId: c.id, ...c.stripMask }));

  const openingTable = candidates.flatMap((c) =>
    (c.ports || []).map((p) => ({
      candidateId: c.id,
      portId: p.id,
      kind: p.kind,
      closeable: p.closeable,
      defaultClosed: p.defaultClosed,
    }))
  );

  const materialTable = parts.map((p) => ({
    partId: String(p?.id || 'part'),
    material: String(p?.material || 'unknown'),
    semantic: classifyLiquidEvidence(p),
  }));

  const topologyValidation = validateFluidTopology({
    fluidContainers,
    fluidSources,
    hydroRotors,
  });

  return {
    entryId: String(entry?.id || entry?.entryId || 'unknown_entry'),
    preserveOriginal: true,
    candidates,
    fluidContainers,
    fluidSources,
    hydroRotors,
    stripMasks,
    materialTable,
    openingTable,
    topologyValidation,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  process.stdout.write('[402B] convert-water-layouts.mjs ready (use surveyLiquid / convertAssetWaterLayouts API)\n');
}
