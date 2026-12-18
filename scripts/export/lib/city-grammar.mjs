/**
 * @file scripts/export/lib/city-grammar.mjs
 * Seat 406A: Quantitative city spatial grammar, Blueprint §3.5 + construction_blueprint_spec §9
 * pre-flight validator, Godot coordinate conversion, explainable street naming,
 * civic service radii, port/tax flow graph, and entryClass accounting.
 */

import crypto from 'node:crypto';

export const CITY_GRAMMAR_VERSION = '406a.1';

const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(Buffer.from(String(text), 'utf8')).digest('hex');
}

/**
 * Convert city-local blueprint coordinates (+Z North, +X East, +Y Up)
 * to right-handed Godot 3D coordinates (-Z North, +X East, +Y Up).
 */
export function toGodotCoord(coord) {
  if (Array.isArray(coord)) {
    return { x: Number(coord[0]), y: Number(coord[1]), z: Object.is(-Number(coord[2]), -0) ? 0 : -Number(coord[2]) };
  }
  const zNeg = -Number(coord.z);
  return {
    x: Number(coord.x),
    y: Number(coord.y),
    z: Object.is(zNeg, -0) ? 0 : zNeg,
  };
}

function boxesOverlapStrict(a, b) {
  return a.xMin < b.xMax && a.xMax > b.xMin && a.zMin < b.zMax && a.zMax > b.zMin;
}

function boxInside(inner, outer) {
  return (
    inner.xMin >= outer.xMin &&
    inner.xMax <= outer.xMax &&
    inner.zMin >= outer.zMin &&
    inner.zMax <= outer.zMax
  );
}

/**
 * construction_blueprint_spec.md §9 quantitative pre-flight gate.
 */
export function validateSitePlanMetrics(metrics) {
  const errors = [];
  if (!metrics || typeof metrics !== 'object') {
    return { ok: false, errors: [{ code: 'invalid_metrics_object' }] };
  }

  // 1. Character hygiene check
  const serialized = JSON.stringify(metrics);
  if (SPACED_MIDDLE_DOT_RE.test(serialized)) {
    errors.push({ code: 'spaced_middle_dot_detected' });
  }
  if (EMOJI_RE.test(serialized)) {
    errors.push({ code: 'emoji_character_detected' });
  }

  // 2. Tier 0..Tier 5 strict monotonic datums & non-overlapping elevation bands
  const tiers = Array.isArray(metrics.tiers) ? metrics.tiers : [];
  if (tiers.length !== 6) {
    errors.push({ code: 'unexpected_tier_count', count: tiers.length });
  }
  for (let i = 0; i < tiers.length; i += 1) {
    const t = tiers[i];
    if (t.index !== i) {
      errors.push({ code: 'tier_index_mismatch', expected: i, actual: t.index });
    }
    if (i > 0) {
      const prev = tiers[i - 1];
      if (!(t.datumYM > prev.datumYM)) {
        errors.push({ code: 'tier_datum_not_monotonic', prev: prev.tierId, curr: t.tierId });
      }
      if (!(t.elevationRangeM[0] > prev.elevationRangeM[1])) {
        errors.push({
          code: 'tier_elevation_range_overlap',
          prev: prev.tierId,
          curr: t.tierId,
          prevMax: prev.elevationRangeM[1],
          currMin: t.elevationRangeM[0],
        });
      }
    }
  }

  // 3. Districts, L01..L20 bounds containment, exclusion zones, and zero pairwise overlap
  const districts = Array.isArray(metrics.districts) ? metrics.districts : [];
  const districtById = new Map(districts.map((d) => [d.zoneId, d]));
  const landmarks = Array.isArray(metrics.landmarks) ? metrics.landmarks : [];
  if (landmarks.length !== 20) {
    errors.push({ code: 'unexpected_landmark_count', count: landmarks.length });
  }

  const referencedKits = new Set();
  for (const d of districts) {
    for (const k of d.dominantKits || []) referencedKits.add(k);
  }

  for (let i = 0; i < landmarks.length; i += 1) {
    const lm = landmarks[i];
    const zone = districtById.get(lm.zoneId);
    if (!zone) {
      errors.push({ code: 'landmark_unknown_zone', landmarkId: lm.id, zoneId: lm.zoneId });
      continue;
    }

    const fb = lm.footprintBoundsM;
    if (!fb || !boxInside(fb, zone.boundsM)) {
      errors.push({
        code: 'landmark_outside_zone_bounds',
        landmarkId: lm.id,
        zoneId: lm.zoneId,
        footprintBoundsM: fb,
        zoneBoundsM: zone.boundsM,
      });
    }

    // Exclusion zone check (e.g., Zone E excludes Zone F)
    for (const exZoneId of zone.exclusionZoneIds || []) {
      const exZone = districtById.get(exZoneId);
      if (exZone && fb && boxesOverlapStrict(fb, exZone.boundsM)) {
        errors.push({
          code: 'landmark_violates_exclusion_zone',
          landmarkId: lm.id,
          zoneId: lm.zoneId,
          excludedZoneId: exZoneId,
        });
      }
    }

    // Pairwise AABB non-overlap across all landmarks
    for (let j = i + 1; j < landmarks.length; j += 1) {
      const other = landmarks[j];
      if (fb && other.footprintBoundsM && boxesOverlapStrict(fb, other.footprintBoundsM)) {
        errors.push({
          code: 'landmark_pairwise_overlap',
          a: lm.id,
          b: other.id,
        });
      }
    }

    for (const k of lm.kits || []) referencedKits.add(k);

    // Dry closed-shell hydraulic invariant
    const containers = lm.hydraulicSlots?.fluidContainers || [];
    for (const fc of containers) {
      if (fc.closedShell !== true || fc.initialMass !== 0) {
        errors.push({
          code: 'fluid_container_not_dry_closed_shell',
          landmarkId: lm.id,
          containerId: fc.id,
          closedShell: fc.closedShell,
          initialMass: fc.initialMass,
        });
      }
    }
  }

  // 4. All MC-01..MC-20 module kits must be referenced
  const kitCatalog = Array.isArray(metrics.moduleKitCatalog) ? metrics.moduleKitCatalog : [];
  for (const kit of kitCatalog) {
    if (!referencedKits.has(kit.kitId)) {
      errors.push({ code: 'unreferenced_module_kit', kitId: kit.kitId });
    }
  }

  // 5. Dual gravity water branches must strictly descend in headElevationYM
  const branches = metrics.hydraulicNetwork?.gravityCascadeBranches || [];
  if (branches.length < 2) {
    errors.push({ code: 'missing_dual_gravity_branches', count: branches.length });
  }
  for (const branch of branches) {
    const nodes = branch.nodes || [];
    for (let i = 1; i < nodes.length; i += 1) {
      if (!(nodes[i].headElevationYM < nodes[i - 1].headElevationYM)) {
        errors.push({
          code: 'gravity_head_not_descending',
          branchId: branch.branchId,
          prevNode: nodes[i - 1],
          currNode: nodes[i],
        });
      }
    }
  }

  return {
    ok: errors.length === 0,
    checkedTiers: tiers.length,
    checkedDistricts: districts.length,
    checkedLandmarks: landmarks.length,
    checkedKits: kitCatalog.length,
    checkedBranches: branches.length,
    errors,
  };
}

export function buildStreetNames(metrics) {
  const hierarchy = metrics.streetHierarchy || [];
  return hierarchy.map((st) => ({
    id: st.id,
    rank: st.rank,
    nameEn: st.nameEn,
    nameZh: st.nameZh,
    clearWidthM: st.clearWidthM,
    maxGradeDeg: st.maxGradeDeg,
    rationale:
      st.rank === 1
        ? 'Primary continuous processional stair spine connecting Harbor Bridge (Tier 1) to Acropolis & Keep (Tier 4-5)'
        : st.rank === 2
          ? 'Terrace ring arterial and waterfront esplanade supporting cart freight across tiers'
          : st.rank === 3
            ? 'District cross street linking craft shops and residential blocks at 1.5 structural bays'
            : 'Service, storm drainage, and stepped pedestrian shortcut alley',
  }));
}

export function computeServiceRadii(metrics) {
  const landmarks = metrics.landmarks || [];
  const findLm = (id) => landmarks.find((l) => l.id === id);
  const serviceSpecs = [
    { service: 'customs_and_port_authority', landmarkId: 'L06', radiusM: 420 },
    { service: 'bonded_market_and_tavern', landmarkId: 'L07', radiusM: 380 },
    { service: 'hydro_power_and_milling', landmarkId: 'L08', radiusM: 450 },
    { service: 'artisan_guild_and_assay', landmarkId: 'L13', radiusM: 460 },
    { service: 'inner_rampart_security', landmarkId: 'L15', radiusM: 420 },
    { service: 'civic_governance_and_law', landmarkId: 'L17', radiusM: 520 },
    { service: 'municipal_water_headworks', landmarkId: 'L19', radiusM: 750 },
    { service: 'citadel_defense_command', landmarkId: 'L20', radiusM: 900 },
  ];

  return serviceSpecs.map((s) => {
    const lm = findLm(s.landmarkId);
    return {
      service: s.service,
      landmarkId: s.landmarkId,
      zoneId: lm?.zoneId || 'unknown',
      tierId: lm?.tierId || 'unknown',
      centerCoordM: lm?.centerCoordM || { x: 0, y: 0, z: 0 },
      godotCoordM: lm?.centerCoordM ? toGodotCoord(lm.centerCoordM) : { x: 0, y: 0, z: 0 },
      serviceRadiusM: s.radiusM,
    };
  });
}

export function computePortAndTaxFlow(metrics) {
  const landmarks = metrics.landmarks || [];
  const lmIds = new Set(landmarks.map((l) => l.id));
  const chain = [
    { step: 1, landmarkId: 'L01', role: 'sea_gate_entry', tariffPct: 0.0, note: 'Tidal entry inspection at Twin-Arch Sea Gate' },
    { step: 2, landmarkId: 'L02', role: 'ship_lock_transit', tariffPct: 1.5, note: 'Lockage fee for inland west-gorge barge transit' },
    { step: 3, landmarkId: 'L04', role: 'wharf_unloading', tariffPct: 1.0, note: 'Crane berth and drydock harbor dues' },
    { step: 4, landmarkId: 'L06', role: 'customs_assessment', tariffPct: 5.0, note: 'Primary maritime customs assessment at Customs Arcade' },
    { step: 5, landmarkId: 'L07', role: 'bonded_cargo_exchange', tariffPct: 2.0, note: 'Bonded warehouse storage and market brokerage levy' },
    { step: 6, landmarkId: 'L13', role: 'guild_assay_excise', tariffPct: 1.5, note: 'Weights, measures, and craft hall certification fee' },
    { step: 7, landmarkId: 'L15', role: 'inner_gate_octroi', tariffPct: 1.0, note: 'Upper terrace check gatehouse transit duty' },
    { step: 8, landmarkId: 'L17', role: 'acropolis_treasury', tariffPct: 0.0, note: 'Civic Hall municipal treasury settlement' },
  ];

  const valid = chain.every((c) => lmIds.has(c.landmarkId));
  const totalNominalTariffPct = Number(
    chain.reduce((acc, c) => acc + c.tariffPct, 0).toFixed(2)
  );

  return {
    valid,
    portOfEntryIds: ['L01', 'L02', 'L04'],
    customsCheckpointId: 'L06',
    treasurySinkId: 'L17',
    totalNominalTariffPct,
    chain,
  };
}

export function classifyEntryDepth(metrics) {
  const landmarks = metrics.landmarks || [];
  const totals = metrics.cityTotals || {};
  let heroFullInterior = 0;
  let heroPartialInterior = 0;
  for (const lm of landmarks) {
    if (lm.interiorDepth === 'FULL_INTERIOR') heroFullInterior += 1;
    else if (lm.interiorDepth === 'PARTIAL_INTERIOR') heroPartialInterior += 1;
  }

  return {
    heroLandmarkCount: landmarks.length,
    heroFullInterior,
    heroPartialInterior,
    secondaryEnterablePlots: Number(totals.secondaryEnterablePlots || 0),
    coreFacadeShellPlots: Number(totals.coreFacadeShellPlots || 0),
    amphitheaterFacadeShellPlots: Number(totals.amphitheaterZoneBDEFacadeShellPlots || 0),
    outerRidgeAndFarmsteadShellPlots: Number(totals.outerRidgeAndFarmsteadShellPlotsMc20 || 0),
    coreUrbanPlots: Number(totals.coreUrbanPlots || 0),
    grandTotalStructureInstances: Number(totals.grandTotalStructureInstances || 0),
    facadeShellsNeverCountedAsEnterable: true,
  };
}
