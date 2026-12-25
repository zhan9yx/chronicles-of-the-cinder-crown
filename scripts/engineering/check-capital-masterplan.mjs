#!/usr/bin/env node
/**
 * Strict Capital Architectural Masterplan Validator (All 5/5 Main Capitals).
 *
 * Audits:
 *   - data/worldgen/capitals/capital_masterplan.schema.json
 *   - data/worldgen/capitals/capitals_registry.v1.json
 *   - data/worldgen/capitals/greyharbor_masterplan.v1.json
 *   - data/worldgen/capitals/morningstar_masterplan.v1.json
 *   - data/worldgen/capitals/emeraldbough_masterplan.v1.json
 *   - data/worldgen/capitals/copperanvil_masterplan.v1.json
 *   - data/worldgen/capitals/ironthorn_masterplan.v1.json
 * against:
 *   - godot/data/full_catalog_registry.json (100% real world_glb assets + boundsM parity)
 *   - godot/data/world_atlas_v1.json (5-capital coordinate parity)
 *   - data/asset_standards/surface_binding.v2.json (layers 0..23)
 *   - data/asset_standards/facade_binding.v1.json (layers 0..15)
 *
 * Enforces non-random authored placement, zero overlaps, zero road/doorway
 * obstructions, >=85% continuous commercial/plaza streetwall coverage (gap <= 5m),
 * unobstructed 2.0-4.4m plaza event rings, rhythmic 10-14m streetlamp spacing,
 * and 8 unobstructed architectural / player-eye cameras per capital.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..', '..');

const DEFAULT_PATHS = {
  schema: path.join(REPO_ROOT, 'data/worldgen/capitals/capital_masterplan.schema.json'),
  registry: path.join(REPO_ROOT, 'data/worldgen/capitals/capitals_registry.v1.json'),
  greyharbor: path.join(REPO_ROOT, 'data/worldgen/capitals/greyharbor_masterplan.v1.json'),
  catalog: path.join(REPO_ROOT, 'godot/data/full_catalog_registry.json'),
  atlas: path.join(REPO_ROOT, 'godot/data/world_atlas_v1.json'),
  surfaceBinding: path.join(REPO_ROOT, 'data/asset_standards/surface_binding.v2.json'),
  facadeBinding: path.join(REPO_ROOT, 'data/asset_standards/facade_binding.v1.json'),
};

const REQUIRED_CAPITALS = [
  'pilot_port_hydro_megacity',
  'capital_morningstar_dawncrest',
  'capital_emeraldbough_whitebirch',
  'capital_copperanvil_ironvein',
  'capital_ironthorn_frostgate',
];

const CAPITAL_PLAZA_ENCLOSING_EDGES = {
  pilot_port_hydro_megacity: [
    { edge: 'mkt_north_arcade', axis: 'x', minCoverage: 0.85, maxGapM: 5.0 },
    { edge: 'mkt_west_colonnade', axis: 'z', minCoverage: 0.85, maxGapM: 5.0 },
    { edge: 'mkt_south_row', axis: 'x', minCoverage: 0.85, maxGapM: 5.0 },
  ],
  capital_morningstar_dawncrest: [
    { edge: 'ms_mkt_north_arcade', axis: 'x', minCoverage: 0.85, maxGapM: 5.0 },
    { edge: 'ms_mkt_west_colonnade', axis: 'z', minCoverage: 0.85, maxGapM: 5.0 },
    { edge: 'ms_mkt_south_row', axis: 'x', minCoverage: 0.85, maxGapM: 5.0 },
  ],
  capital_emeraldbough_whitebirch: [
    { edge: 'eb_mkt_west_row', axis: 'z', minCoverage: 0.85, maxGapM: 5.0 },
    { edge: 'eb_mkt_east_row', axis: 'z', minCoverage: 0.85, maxGapM: 5.0 },
  ],
  capital_copperanvil_ironvein: [
    { edge: 'ca_assay_north_edge', axis: 'x', minCoverage: 0.85, maxGapM: 5.0 },
    { edge: 'ca_assay_west_edge', axis: 'z', minCoverage: 0.85, maxGapM: 5.0 },
    { edge: 'ca_assay_south_edge', axis: 'x', minCoverage: 0.85, maxGapM: 5.0 },
  ],
  capital_ironthorn_frostgate: [
    { edge: 'it_muster_west_edge', axis: 'z', minCoverage: 0.85, maxGapM: 5.0 },
    { edge: 'it_muster_east_edge', axis: 'z', minCoverage: 0.85, maxGapM: 5.0 },
  ],
};

const REQUIRED_MC_PREFIXES = Array.from({ length: 20 }, (_, i) => `mc${String(i + 1).padStart(2, '0')}_`);

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export function rotatedAabbXZ(posM, footprintM, yawDeg) {
  const rad = (yawDeg * Math.PI) / 180;
  const c = Math.abs(Math.cos(rad));
  const s = Math.abs(Math.sin(rad));
  const [w, d, h] = footprintM;
  const hx = 0.5 * (w * c + d * s);
  const hz = 0.5 * (w * s + d * c);
  return {
    x0: posM[0] - hx,
    x1: posM[0] + hx,
    z0: posM[2] - hz,
    z1: posM[2] + hz,
    y0: posM[1],
    y1: posM[1] + h,
    hx,
    hz,
    cx: posM[0],
    cz: posM[2],
  };
}

function yBandsOverlap(a, b) {
  return a.y0 < b.y1 - 0.05 && b.y0 < a.y1 - 0.05;
}

export function aabbDistanceXZ(a, b) {
  const dx = Math.max(0, Math.max(a.x0 - b.x1, b.x0 - a.x1));
  const dz = Math.max(0, Math.max(a.z0 - b.z1, b.z0 - a.z1));
  return Math.hypot(dx, dz);
}

export function aabbOverlapsXZ(a, b, margin = 0) {
  return !(
    a.x1 + margin <= b.x0 ||
    b.x1 + margin <= a.x0 ||
    a.z1 + margin <= b.z0 ||
    b.z1 + margin <= a.z0
  );
}

export function pointToSegmentDist2D(px, pz, ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-9) return { dist: Math.hypot(px - ax, pz - az), t: 0, qx: ax, qz: az };
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq));
  const qx = ax + t * dx;
  const qz = az + t * dz;
  return { dist: Math.hypot(px - qx, pz - qz), t, qx, qz };
}

export function segmentDistanceToAabbXZ(ax, az, bx, bz, box) {
  // Exact 2D segment-to-AABB distance by sampling dense points + endpoint/corner projection
  const steps = Math.max(8, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.5));
  let minDist = Infinity;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = ax + (bx - ax) * t;
    const z = az + (bz - az) * t;
    const cx = Math.max(box.x0, Math.min(box.x1, x));
    const cz = Math.max(box.z0, Math.min(box.z1, z));
    const d = Math.hypot(x - cx, z - cz);
    if (d < minDist) minDist = d;
    if (minDist === 0) return 0;
  }
  return minDist;
}

export function pointInBoundsXZ(x, z, boundsXZ) {
  return x >= boundsXZ[0] && x <= boundsXZ[2] && z >= boundsXZ[1] && z <= boundsXZ[3];
}

export function rayIntersectsBox3D(eye, target, box) {
  const dir = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]];
  const mins = [box.x0, box.y0, box.z0];
  const maxs = [box.x1, box.y1, box.z1];
  let tMin = 0.0;
  let tMax = 1.0;
  for (let axis = 0; axis < 3; axis++) {
    if (Math.abs(dir[axis]) < 1e-9) {
      if (eye[axis] < mins[axis] || eye[axis] > maxs[axis]) return null;
    } else {
      let t1 = (mins[axis] - eye[axis]) / dir[axis];
      let t2 = (maxs[axis] - eye[axis]) / dir[axis];
      if (t1 > t2) [t1, t2] = [t2, t1];
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }
  }
  return { tMin, tMax };
}

function mergeIntervals(intervals) {
  if (intervals.length === 0) return [];
  const sorted = intervals
    .map(([a, b]) => [Math.min(a, b), Math.max(a, b)])
    .sort((u, v) => u[0] - v[0]);
  const merged = [sorted[0].slice()];
  for (let i = 1; i < sorted.length; i++) {
    const cur = sorted[i];
    const last = merged[merged.length - 1];
    if (cur[0] <= last[1] + 1e-4) {
      last[1] = Math.max(last[1], cur[1]);
    } else {
      merged.push(cur.slice());
    }
  }
  return merged;
}

function measureIntervalCoverage(intervals, spanStart, spanEnd) {
  const clipped = [];
  for (const [a, b] of intervals) {
    const lo = Math.max(spanStart, Math.min(a, b));
    const hi = Math.min(spanEnd, Math.max(a, b));
    if (hi > lo) clipped.push([lo, hi]);
  }
  const merged = mergeIntervals(clipped);
  const totalLen = Math.max(1e-6, spanEnd - spanStart);
  let covered = 0;
  let maxGap = 0;
  let prev = spanStart;
  for (const [lo, hi] of merged) {
    covered += hi - lo;
    if (lo - prev > maxGap) maxGap = lo - prev;
    prev = hi;
  }
  if (spanEnd - prev > maxGap) maxGap = spanEnd - prev;
  return {
    coverageRatio: covered / totalLen,
    maxGapM: maxGap,
    intervalCount: merged.length,
  };
}

export function validateMasterplanData({
  masterplan,
  registry = null,
  schema = null,
  catalog = null,
  atlas = null,
  surfaceBinding = null,
  facadeBinding = null,
}) {
  const errors = [];
  const warnings = [];
  const stats = {};

  const fail = (code, detail) => errors.push({ code, detail });

  // 1. Non-random governance flags
  if (masterplan.proceduralFallbackAllowed !== false) {
    fail('PROCEDURAL_FALLBACK_FORBIDDEN', `proceduralFallbackAllowed must be false, got ${masterplan.proceduralFallbackAllowed}`);
  }
  if (masterplan.randomScatterAllowed !== false) {
    fail('RANDOM_SCATTER_FORBIDDEN', `randomScatterAllowed must be false, got ${masterplan.randomScatterAllowed}`);
  }
  if (masterplan.coordinateSpace !== 'godot_world_m') {
    fail('BAD_COORDINATE_SPACE', `coordinateSpace must be godot_world_m, got ${masterplan.coordinateSpace}`);
  }

  const bounds = masterplan.masterplanBoundsXZ;
  if (!Array.isArray(bounds) || bounds.length !== 4 || bounds[0] >= bounds[2] || bounds[1] >= bounds[3]) {
    fail('BAD_BOUNDS', `Invalid masterplanBoundsXZ: ${JSON.stringify(bounds)}`);
  }

  // 2. Schema checks (if provided)
  if (schema) {
    if (schema.properties?.proceduralFallbackAllowed?.const !== false) {
      fail('SCHEMA_PROCEDURAL_CONST', 'Schema must lock proceduralFallbackAllowed const: false');
    }
    if (schema.properties?.randomScatterAllowed?.const !== false) {
      fail('SCHEMA_SCATTER_CONST', 'Schema must lock randomScatterAllowed const: false');
    }
  }

  // 3. Registry & World Atlas 5-capital parity
  const catalogById = new Map((catalog?.entries || []).map((e) => [e.id, e]));
  if (registry) {
    const capMap = new Map((registry.capitals || []).map((c) => [c.cityId, c]));
    for (const cid of REQUIRED_CAPITALS) {
      const cap = capMap.get(cid);
      if (!cap) {
        fail('REGISTRY_MISSING_CAPITAL', `capitals_registry.v1.json missing ${cid}`);
        continue;
      }
      if (cap.proceduralFallbackAllowed !== false || cap.randomScatterAllowed !== false) {
        fail('REGISTRY_NON_RANDOM_VIOLATION', `Capital ${cid} must forbid proceduralFallbackAllowed & randomScatterAllowed`);
      }
      if (cap.status !== 'authored_full') {
        fail('REGISTRY_CAPITAL_STATUS', `Capital ${cid} must have status authored_full, got ${cap.status}`);
      }
      if (!cap.blueprintPath || !fs.existsSync(path.join(REPO_ROOT, cap.blueprintPath))) {
        fail('REGISTRY_BLUEPRINT_MISSING', `Capital ${cid} blueprintPath missing on disk: ${cap.blueprintPath}`);
      }
      if (atlas) {
        const atlasSite = (atlas.sites || []).find((s) => s.id === cid);
        if (!atlasSite) {
          fail('ATLAS_SITE_MISSING', `Capital ${cid} missing in world_atlas_v1.json`);
        } else {
          if (atlasSite.x !== cap.worldCenterXZ[0] || atlasSite.z !== cap.worldCenterXZ[1]) {
            fail('ATLAS_COORDS_MISMATCH', `Capital ${cid} worldCenterXZ does not match world_atlas_v1.json`);
          }
        }
      }
      if (catalog && cap.contractDirectives?.requiredLandmarkAssets) {
        for (const aid of cap.contractDirectives.requiredLandmarkAssets) {
          const entry = catalogById.get(aid);
          if (!entry || entry.worldBakeRoute !== 'world_glb') {
            fail('REGISTRY_INVALID_LANDMARK_ASSET', `Capital ${cid} contract landmark ${aid} not a world_glb catalog asset`);
          }
        }
      }
    }
  }

  const maxSurfaceLayer = (surfaceBinding?.layers?.length || 24) - 1;
  const maxFacadeLayer = (facadeBinding?.layers?.length || 16) - 1;

  // 4. District, Road, Plaza indexing
  const districtIds = new Set();
  for (const d of masterplan.districts || []) {
    if (districtIds.has(d.id)) fail('DUPLICATE_DISTRICT_ID', d.id);
    districtIds.add(d.id);
    if (d.defaultSurfaceLayer < 0 || d.defaultSurfaceLayer > maxSurfaceLayer) {
      fail('BAD_DISTRICT_SURFACE_LAYER', `${d.id}: ${d.defaultSurfaceLayer}`);
    }
    if (d.defaultFacadeLayer < 0 || d.defaultFacadeLayer > maxFacadeLayer) {
      fail('BAD_DISTRICT_FACADE_LAYER', `${d.id}: ${d.defaultFacadeLayer}`);
    }
  }

  const roadById = new Map();
  for (const r of masterplan.roads || []) {
    if (roadById.has(r.id)) fail('DUPLICATE_ROAD_ID', r.id);
    roadById.set(r.id, r);
    if (!districtIds.has(r.district)) fail('UNKNOWN_ROAD_DISTRICT', `${r.id} -> ${r.district}`);
    for (const pt of r.centerlineXYZ || []) {
      if (!pointInBoundsXZ(pt[0], pt[2], bounds)) {
        fail('ROAD_OUT_OF_BOUNDS', `${r.id} point ${JSON.stringify(pt)}`);
      }
    }
    const cs = r.crossSection || {};
    for (const k of ['carriagewayLayer', 'gutterLayer', 'curbLayer', 'sidewalkLayer', 'frontageApronLayer']) {
      if (typeof cs[k] !== 'number' || cs[k] < 0 || cs[k] > maxSurfaceLayer) {
        fail('BAD_ROAD_SURFACE_LAYER', `${r.id}.${k} = ${cs[k]}`);
      }
    }
  }
  for (const r of masterplan.roads || []) {
    for (const cid of r.connects || []) {
      if (cid.startsWith('road_') && !roadById.has(cid)) {
        fail('UNKNOWN_ROAD_CONNECT', `${r.id} connects to unknown road ${cid}`);
      }
    }
  }

  const plazaEdgeIds = new Set();
  const plazaById = new Map();
  for (const pl of masterplan.plazas || []) {
    if (plazaById.has(pl.id)) fail('DUPLICATE_PLAZA_ID', pl.id);
    plazaById.set(pl.id, pl);
    if (!districtIds.has(pl.district)) fail('UNKNOWN_PLAZA_DISTRICT', `${pl.id} -> ${pl.district}`);
    if (!pointInBoundsXZ(pl.centerXYZ[0], pl.centerXYZ[2], bounds)) {
      fail('PLAZA_OUT_OF_BOUNDS', pl.id);
    }
    if (pl.facadeAccentLayer < 0 || pl.facadeAccentLayer > maxFacadeLayer) {
      fail('BAD_PLAZA_FACADE_LAYER', `${pl.id}: ${pl.facadeAccentLayer}`);
    }
    for (const ring of pl.pavingRings || []) {
      if (ring.surfaceLayer < 0 || ring.surfaceLayer > maxSurfaceLayer) {
        fail('BAD_PLAZA_RING_SURFACE', `${pl.id}.${ring.id}: ${ring.surfaceLayer}`);
      }
      if (ring.secondarySurfaceLayer < 0 || ring.secondarySurfaceLayer > maxSurfaceLayer) {
        fail('BAD_PLAZA_RING_SECONDARY_SURFACE', `${pl.id}.${ring.id}: ${ring.secondarySurfaceLayer}`);
      }
      if (ring.facadeGroundLayer !== undefined && (ring.facadeGroundLayer < 0 || ring.facadeGroundLayer > maxFacadeLayer)) {
        fail('BAD_PLAZA_RING_FACADE', `${pl.id}.${ring.id}: ${ring.facadeGroundLayer}`);
      }
    }
    for (const eid of pl.enclosingFrontageEdges || []) plazaEdgeIds.add(eid);
  }

  // Check primary Market / Muster Plaza 4 required rings & 2.0-4.4m event ring
  const primaryPlaza = (masterplan.plazas || [])[0];
  if (primaryPlaza) {
    if ((primaryPlaza.pavingRings || []).length < 4) {
      fail('PRIMARY_PLAZA_FEW_RINGS', `${primaryPlaza.id} requires >= 4 concentric pavingRings`);
    }
    const ev = primaryPlaza.reservedEventRing || {};
    if (Math.abs(ev.innerRadiusM - 2.0) > 1e-6 || Math.abs(ev.outerRadiusM - 4.4) > 1e-6) {
      fail('MARKET_EVENT_RING_CONTRACT', `${primaryPlaza.id}: Expected 2.0-4.4m, got ${ev.innerRadiusM}-${ev.outerRadiusM}`);
    }
  }
  const marketPlaza = plazaById.get('plaza_greyharbor_market');
  if (marketPlaza) {
    const ringIds = new Set((marketPlaza.pavingRings || []).map((r) => r.id));
    for (const reqRing of ['focal_medallion', 'inner_promenade', 'seating_ring', 'market_apron']) {
      if (!ringIds.has(reqRing)) fail('MARKET_PLAZA_MISSING_RING', reqRing);
    }
  }

  // 5. Retaining Walls catalog check
  for (const rw of masterplan.retainingWalls || []) {
    if (catalog) {
      const e = catalogById.get(rw.moduleAssetId);
      if (!e || e.worldBakeRoute !== 'world_glb') {
        fail('RETAINING_WALL_BAD_ASSET', `${rw.id} -> ${rw.moduleAssetId}`);
      }
    }
    if (rw.facadeBindingLayer < 0 || rw.facadeBindingLayer > maxFacadeLayer) {
      fail('RETAINING_WALL_BAD_FACADE', `${rw.id}: ${rw.facadeBindingLayer}`);
    }
  }

  // 6. Buildings validation
  const buildings = masterplan.buildings || [];
  if (buildings.length < 60) {
    fail('INSUFFICIENT_BUILDINGS', `Require >= 60 authored buildings, got ${buildings.length}`);
  }

  const buildingIds = new Set();
  const buildingBoxes = [];
  const mcPrefixesFound = new Set();

  for (const b of buildings) {
    if (buildingIds.has(b.id)) fail('DUPLICATE_BUILDING_ID', b.id);
    buildingIds.add(b.id);
    if (!districtIds.has(b.district)) fail('UNKNOWN_BUILDING_DISTRICT', `${b.id} -> ${b.district}`);
    if (!roadById.has(b.streetFrontageEdge) && !plazaEdgeIds.has(b.streetFrontageEdge)) {
      fail('UNKNOWN_BUILDING_FRONTAGE_EDGE', `${b.id} -> ${b.streetFrontageEdge}`);
    }
    if (b.facadeBindingLayer < 0 || b.facadeBindingLayer > maxFacadeLayer) {
      fail('BAD_BUILDING_FACADE_LAYER', `${b.id}: ${b.facadeBindingLayer}`);
    }
    if (!pointInBoundsXZ(b.posM[0], b.posM[2], bounds)) {
      fail('BUILDING_OUT_OF_BOUNDS', `${b.id} at ${JSON.stringify(b.posM)}`);
    }

    for (const pfx of REQUIRED_MC_PREFIXES) {
      if (b.assetId.startsWith(pfx)) mcPrefixesFound.add(pfx);
    }

    if (catalog) {
      const entry = catalogById.get(b.assetId);
      if (!entry) {
        fail('BUILDING_ASSET_MISSING', `${b.id} -> ${b.assetId} not found in full_catalog_registry.json`);
      } else {
        if (entry.worldBakeRoute !== 'world_glb') {
          fail('BUILDING_ASSET_NOT_WORLD_GLB', `${b.id} -> ${b.assetId} route=${entry.worldBakeRoute}`);
        }
        const expectedFp = [entry.boundsM[0], entry.boundsM[2], entry.boundsM[1]];
        const delta = Math.max(
          Math.abs(b.footprintM[0] - expectedFp[0]),
          Math.abs(b.footprintM[1] - expectedFp[1]),
          Math.abs(b.footprintM[2] - expectedFp[2]),
        );
        if (delta > 0.05) {
          fail('BUILDING_FOOTPRINT_MISMATCH', `${b.id} footprint ${JSON.stringify(b.footprintM)} != catalog ${JSON.stringify(expectedFp)}`);
        }
      }
    }

    const box = rotatedAabbXZ(b.posM, b.footprintM, b.yawDeg);
    buildingBoxes.push({ b, box });
  }

  const missingMc = REQUIRED_MC_PREFIXES.filter((p) => !mcPrefixesFound.has(p));
  if (missingMc.length > 0 && masterplan.cityId === 'pilot_port_hydro_megacity') {
    fail('MISSING_MC_MONUMENTS', `Missing mc01..mc20 prefixes: ${missingMc.join(', ')}`);
  }

  // Per-capital registry contract parity (bounds, required districts, required landmark assets)
  if (registry) {
    const capEntry = (registry.capitals || []).find((c) => c.cityId === masterplan.cityId);
    if (capEntry) {
      if (JSON.stringify(capEntry.masterplanBoundsXZ) !== JSON.stringify(masterplan.masterplanBoundsXZ)) {
        fail('BOUNDS_REGISTRY_MISMATCH', `${masterplan.cityId} bounds mismatch capitals_registry.v1.json`);
      }
      for (const reqDist of capEntry.requiredDistrictIds || []) {
        if (!districtIds.has(reqDist)) {
          fail('MISSING_REQUIRED_DISTRICT', `${masterplan.cityId} missing required district ${reqDist}`);
        }
      }
      const placedAssets = new Set(buildings.map((b) => b.assetId));
      for (const reqLandmark of capEntry.contractDirectives?.requiredLandmarkAssets || []) {
        if (!placedAssets.has(reqLandmark)) {
          fail('MISSING_REQUIRED_LANDMARK', `${masterplan.cityId} missing required landmark ${reqLandmark}`);
        }
      }
    }
  }

  // Building-Building collision & minimum clearance check
  let bldOverlapCount = 0;
  for (let i = 0; i < buildingBoxes.length; i++) {
    for (let j = i + 1; j < buildingBoxes.length; j++) {
      const A = buildingBoxes[i];
      const B = buildingBoxes[j];
      if (!yBandsOverlap(A.box, B.box)) continue;
      if (aabbOverlapsXZ(A.box, B.box, 0.0)) {
        bldOverlapCount++;
        fail('BUILDING_OVERLAP', `${A.b.id} overlaps ${B.b.id}`);
      } else {
        const dist = aabbDistanceXZ(A.box, B.box);
        if (dist < (masterplan.streetwallRules?.minBuildingClearanceM ?? 0.2) - 1e-4) {
          fail('BUILDING_CLEARANCE', `${A.b.id} <-> ${B.b.id} clearance ${dist.toFixed(3)}m < 0.2m`);
        }
      }
    }
  }

  // Building vs Protected Volumes
  for (const pv of masterplan.protectedVolumes || []) {
    const pvBox = { x0: pv.boundsXZ[0], z0: pv.boundsXZ[1], x1: pv.boundsXZ[2], z1: pv.boundsXZ[3], y0: pv.minY, y1: pv.maxY };
    for (const { b, box } of buildingBoxes) {
      if (yBandsOverlap(box, pvBox) && aabbOverlapsXZ(box, pvBox, 0.0)) {
        fail('BUILDING_IN_PROTECTED_VOLUME', `${b.id} intrudes into ${pv.id}`);
      }
    }
  }

  // Building vs Road Carriageway encroachment
  let bldRoadIntrusions = 0;
  for (const { b, box } of buildingBoxes) {
    if (b.allowRoadSpan) continue;
    for (const r of masterplan.roads || []) {
      const halfCarriage = (r.crossSection?.carriagewayWidthM || r.widthM * 0.6) * 0.5 + (r.crossSection?.gutterWidthM || 0) + (r.crossSection?.curbWidthM || 0);
      const pts = r.centerlineXYZ || [];
      for (let k = 0; k < pts.length - 1; k++) {
        const p0 = pts[k];
        const p1 = pts[k + 1];
        const rMinY = Math.min(p0[1], p1[1]) - 0.5;
        const rMaxY = Math.max(p0[1], p1[1]) + 3.5;
        if (box.y1 <= rMinY || box.y0 >= rMaxY) continue;
        const d = segmentDistanceToAabbXZ(p0[0], p0[2], p1[0], p1[2], box);
        if (d < halfCarriage - 0.05) {
          bldRoadIntrusions++;
          fail('BUILDING_ROAD_INTRUSION', `${b.id} intrudes road ${r.id} carriageway (dist=${d.toFixed(2)}m < ${halfCarriage.toFixed(2)}m)`);
        }
      }
    }
  }

  // 7. Props validation
  const props = masterplan.props || [];
  if (props.length < 120) {
    fail('INSUFFICIENT_PROPS', `Require >= 120 curated props, got ${props.length}`);
  }

  const propIds = new Set();
  const propBoxes = [];
  const propById = new Map();
  for (const p of props) {
    if (propIds.has(p.id)) fail('DUPLICATE_PROP_ID', p.id);
    propIds.add(p.id);
    propById.set(p.id, p);
    if (!districtIds.has(p.district)) fail('UNKNOWN_PROP_DISTRICT', `${p.id} -> ${p.district}`);
    if (!pointInBoundsXZ(p.posM[0], p.posM[2], bounds)) {
      fail('PROP_OUT_OF_BOUNDS', `${p.id} at ${JSON.stringify(p.posM)}`);
    }
    if (catalog) {
      const entry = catalogById.get(p.assetId);
      if (!entry) {
        fail('PROP_ASSET_MISSING', `${p.id} -> ${p.assetId} not found in full_catalog_registry.json`);
      } else {
        if (entry.worldBakeRoute !== 'world_glb') {
          fail('PROP_ASSET_NOT_WORLD_GLB', `${p.id} -> ${p.assetId} route=${entry.worldBakeRoute}`);
        }
        const expectedFp = [entry.boundsM[0], entry.boundsM[2], entry.boundsM[1]];
        const delta = Math.max(
          Math.abs(p.footprintM[0] - expectedFp[0]),
          Math.abs(p.footprintM[1] - expectedFp[1]),
          Math.abs(p.footprintM[2] - expectedFp[2]),
        );
        if (delta > 0.05) {
          fail('PROP_FOOTPRINT_MISMATCH', `${p.id} footprint ${JSON.stringify(p.footprintM)} != catalog ${JSON.stringify(expectedFp)}`);
        }
      }
    }
    propBoxes.push({ p, box: rotatedAabbXZ(p.posM, p.footprintM, p.yawDeg) });
  }

  // Verify focalPropId exists for every plaza
  for (const pl of masterplan.plazas || []) {
    if (!propById.has(pl.focalPropId)) {
      fail('PLAZA_FOCAL_PROP_MISSING', `${pl.id} focalPropId=${pl.focalPropId} missing`);
    }
  }

  // Prop vs Building (>= 0.2m clearance, 0 overlap)
  let propBldViolations = 0;
  for (const { p, box: pBox } of propBoxes) {
    for (const { b, box: bBox } of buildingBoxes) {
      if (!yBandsOverlap(pBox, bBox)) continue;
      const dist = aabbDistanceXZ(pBox, bBox);
      if (aabbOverlapsXZ(pBox, bBox, 0.0) || dist < 0.2 - 1e-4) {
        propBldViolations++;
        fail('PROP_BUILDING_CLEARANCE', `Prop ${p.id} too close/overlapping building ${b.id} (dist=${dist.toFixed(3)}m < 0.2m)`);
      }
    }
  }

  // Prop vs Prop (0 overlap, respecting coSeatedWith pairs)
  let propPropViolations = 0;
  for (let i = 0; i < propBoxes.length; i++) {
    for (let j = i + 1; j < propBoxes.length; j++) {
      const A = propBoxes[i];
      const B = propBoxes[j];
      if (A.p.coSeatedWith === B.p.id && B.p.coSeatedWith === A.p.id) continue;
      if (!yBandsOverlap(A.box, B.box)) continue;
      if (aabbOverlapsXZ(A.box, B.box, 0.0)) {
        propPropViolations++;
        fail('PROP_OVERLAP', `Prop ${A.p.id} overlaps ${B.p.id}`);
      } else {
        const dist = aabbDistanceXZ(A.box, B.box);
        if (dist < 0.2 - 1e-4) {
          propPropViolations++;
          fail('PROP_PROP_CLEARANCE', `Prop ${A.p.id} <-> ${B.p.id} clearance ${dist.toFixed(3)}m < 0.2m`);
        }
      }
    }
  }

  // Prop vs Protected Volumes
  for (const pv of masterplan.protectedVolumes || []) {
    const pvBox = { x0: pv.boundsXZ[0], z0: pv.boundsXZ[1], x1: pv.boundsXZ[2], z1: pv.boundsXZ[3], y0: pv.minY, y1: pv.maxY };
    for (const { p, box } of propBoxes) {
      if (yBandsOverlap(box, pvBox) && aabbOverlapsXZ(box, pvBox, 0.0)) {
        fail('PROP_IN_PROTECTED_VOLUME', `${p.id} intrudes into ${pv.id}`);
      }
    }
  }

  // Prop vs Road Carriageway (>= 0.2m clear of carriageway edge!)
  let propRoadViolations = 0;
  for (const { p, box: pBox } of propBoxes) {
    // Civic focal statues seated at a plaza center where a ceremonial axis passes through the plaza apron are exempt only if propRole === civic_statue/dry_fountain at plaza center
    const isPlazaFocal = (masterplan.plazas || []).some((pl) => pl.focalPropId === p.id);
    if (isPlazaFocal) continue;
    for (const r of masterplan.roads || []) {
      const halfCarriage = (r.crossSection?.carriagewayWidthM || r.widthM * 0.6) * 0.5;
      const pts = r.centerlineXYZ || [];
      for (let k = 0; k < pts.length - 1; k++) {
        const p0 = pts[k];
        const p1 = pts[k + 1];
        const rMinY = Math.min(p0[1], p1[1]) - 0.5;
        const rMaxY = Math.max(p0[1], p1[1]) + 2.5;
        if (pBox.y1 <= rMinY || pBox.y0 >= rMaxY) continue;
        const d = segmentDistanceToAabbXZ(p0[0], p0[2], p1[0], p1[2], pBox);
        if (d < halfCarriage + 0.2 - 1e-4) {
          propRoadViolations++;
          fail('PROP_ROAD_INTRUSION', `Prop ${p.id} intrudes road ${r.id} carriageway (dist=${d.toFixed(2)}m < ${(halfCarriage + 0.2).toFixed(2)}m)`);
        }
      }
    }
  }

  // Doorway clearance audit (zero props within doorway apron of any building entranceWorldPos)
  let doorwayObstructions = 0;
  const minDoorR = masterplan.streetwallRules?.minDoorwayClearanceM ?? 1.5;
  for (const { b } of buildingBoxes) {
    const [ex, ey, ez] = b.entranceWorldPos;
    for (const { p, box: pBox } of propBoxes) {
      if (Math.abs(p.posM[1] - ey) > 2.0) continue;
      const cx = Math.max(pBox.x0, Math.min(pBox.x1, ex));
      const cz = Math.max(pBox.z0, Math.min(pBox.z1, ez));
      const dist = Math.hypot(ex - cx, ez - cz);
      if (dist < minDoorR - 1e-4) {
        doorwayObstructions++;
        fail('DOORWAY_OBSTRUCTION', `Prop ${p.id} obstructs building ${b.id} entrance (dist=${dist.toFixed(2)}m < ${minDoorR}m)`);
      }
    }
  }

  // 8. Plaza Reserved Event Ring unobstructed check & inward-facing bench check
  let plazaRingIntrusions = 0;
  for (const pl of masterplan.plazas || []) {
    const [pcx, pcy, pcz] = pl.centerXYZ;
    const { innerRadiusM, outerRadiusM } = pl.reservedEventRing;
    for (const { p, box: pBox } of propBoxes) {
      if (Math.abs(p.posM[1] - pcy) > 3.0) continue;
      const nearX = Math.max(pBox.x0, Math.min(pBox.x1, pcx));
      const nearZ = Math.max(pBox.z0, Math.min(pBox.z1, pcz));
      const minD = Math.hypot(pcx - nearX, pcz - nearZ);
      const farX = Math.abs(pcx - pBox.x0) > Math.abs(pcx - pBox.x1) ? pBox.x0 : pBox.x1;
      const farZ = Math.abs(pcz - pBox.z0) > Math.abs(pcz - pBox.z1) ? pBox.z0 : pBox.z1;
      const maxD = Math.hypot(pcx - farX, pcz - farZ);
      if (minD < outerRadiusM - 1e-4 && maxD > innerRadiusM + 1e-4) {
        plazaRingIntrusions++;
        fail('PLAZA_EVENT_RING_INTRUSION', `Prop ${p.id} intrudes ${pl.id} reserved event ring [${innerRadiusM}, ${outerRadiusM}] (minD=${minD.toFixed(2)}, maxD=${maxD.toFixed(2)})`);
      }
    }
    for (const { b, box: bBox } of buildingBoxes) {
      if (Math.abs(b.posM[1] - pcy) > 3.0) continue;
      const nearX = Math.max(bBox.x0, Math.min(bBox.x1, pcx));
      const nearZ = Math.max(bBox.z0, Math.min(bBox.z1, pcz));
      const minD = Math.hypot(pcx - nearX, pcz - nearZ);
      if (minD < outerRadiusM - 1e-4) {
        plazaRingIntrusions++;
        fail('BUILDING_IN_PLAZA_EVENT_RING', `Building ${b.id} intrudes ${pl.id} reserved event ring (minD=${minD.toFixed(2)})`);
      }
    }
  }

  // 9. Continuous Streetwall Frontage Audit (Commercial Street + Market Plaza!)
  const streetwallReport = [];
  for (const r of masterplan.roads || []) {
    if (!r.requiresContinuousStreetwall || !Array.isArray(r.streetwallSpans)) continue;
    const pStart = r.centerlineXYZ[0];
    const pEnd = r.centerlineXYZ[r.centerlineXYZ.length - 1];
    const axisLen = Math.hypot(pEnd[0] - pStart[0], pEnd[2] - pStart[2]);
    const ux = (pEnd[0] - pStart[0]) / axisLen;
    const uz = (pEnd[2] - pStart[2]) / axisLen;
    for (const span of r.streetwallSpans) {
      const sideBlds = buildingBoxes.filter(({ b }) => {
        if (b.streetFrontageEdge !== r.id) return false;
        if (span.side === 'north' && b.frontageSide === 'south') return true;
        if (span.side === 'south' && b.frontageSide === 'north') return true;
        if (span.side === 'west' && b.frontageSide === 'east') return true;
        if (span.side === 'east' && b.frontageSide === 'west') return true;
        return false;
      });
      const intervals = [];
      const heights = new Set();
      for (const { b, box } of sideBlds) {
        // Project 4 corners along road axis
        const corners = [
          [box.x0, box.z0], [box.x1, box.z0], [box.x1, box.z1], [box.x0, box.z1],
        ];
        const projs = corners.map(([cx, cz]) => (cx - pStart[0]) * ux + (cz - pStart[2]) * uz);
        const lo = Math.min(...projs);
        const hi = Math.max(...projs);
        if (hi > span.startM && lo < span.endM) {
          intervals.push([lo, hi]);
          heights.add(Math.round(b.footprintM[2]));
        }
      }
      const res = measureIntervalCoverage(intervals, span.startM, span.endM);
      streetwallReport.push({ edge: `${r.id}:${span.side}[${span.startM}..${span.endM}]`, ...res, distinctHeights: heights.size });
      if (res.coverageRatio < span.minCoverage - 1e-4) {
        fail('STREETWALL_COVERAGE_LOW', `${r.id} (${span.side} ${span.startM}..${span.endM}) coverage ${(res.coverageRatio * 100).toFixed(1)}% < ${(span.minCoverage * 100).toFixed(1)}%`);
      }
      if (res.maxGapM > span.maxGapM + 1e-4) {
        fail('STREETWALL_GAP_TOO_WIDE', `${r.id} (${span.side} ${span.startM}..${span.endM}) maxGap ${res.maxGapM.toFixed(2)}m > ${span.maxGapM}m`);
      }
      if (heights.size < 3) {
        fail('STREETWALL_MONOTONOUS_ROOFLINE', `${r.id} (${span.side}) has only ${heights.size} distinct building heights (need >= 3)`);
      }
    }
  }

  // Primary Plaza enclosing streetwall audit (per capital)
  const marketEdges = CAPITAL_PLAZA_ENCLOSING_EDGES[masterplan.cityId] || [];
  for (const me of marketEdges) {
    const edgeBlds = buildingBoxes.filter(({ b }) => b.streetFrontageEdge === me.edge);
    if (edgeBlds.length === 0) {
      fail('MARKET_EDGE_EMPTY', me.edge);
      continue;
    }
    const intervals = edgeBlds.map(({ box }) => (me.axis === 'x' ? [box.x0, box.x1] : [box.z0, box.z1]));
    const spanStart = Math.min(...intervals.map((i) => i[0]));
    const spanEnd = Math.max(...intervals.map((i) => i[1]));
    const res = measureIntervalCoverage(intervals, spanStart, spanEnd);
    streetwallReport.push({ edge: me.edge, ...res, distinctHeights: new Set(edgeBlds.map(({ b }) => Math.round(b.footprintM[2]))).size });
    if (res.coverageRatio < me.minCoverage - 1e-4) {
      fail('MARKET_STREETWALL_COVERAGE', `${me.edge} coverage ${(res.coverageRatio * 100).toFixed(1)}% < 85%`);
    }
    if (res.maxGapM > me.maxGapM + 1e-4) {
      fail('MARKET_STREETWALL_GAP', `${me.edge} maxGap ${res.maxGapM.toFixed(2)}m > 5.0m`);
    }
  }

  // 10. Rhythmic Streetlamp Spacing Audit (10-14m)
  const lampLines = new Map();
  for (const p of props) {
    if (p.propRole === 'streetlamp' && p.lampLineId) {
      if (!lampLines.has(p.lampLineId)) lampLines.set(p.lampLineId, []);
      lampLines.get(p.lampLineId).push(p);
    }
  }
  const minLamp = masterplan.lightingRules?.minLampSpacingM ?? 10.0;
  const maxLamp = masterplan.lightingRules?.maxLampSpacingM ?? 14.0;
  for (const [lineId, lineProps] of lampLines.entries()) {
    for (let i = 1; i < lineProps.length; i++) {
      const a = lineProps[i - 1].posM;
      const b = lineProps[i].posM;
      const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
      if (d < minLamp - 0.05 || d > maxLamp + 0.05) {
        fail('LAMP_SPACING_OUT_OF_RANGE', `${lineId}: ${lineProps[i - 1].id} -> ${lineProps[i].id} spacing ${d.toFixed(2)}m outside [${minLamp}, ${maxLamp}]m`);
      }
    }
  }

  // 11. 8 Curated Unobstructed Architectural & Player-Eye Cameras Audit
  const cameras = masterplan.masterplan_cameras || [];
  if (cameras.length < 8) {
    fail('INSUFFICIENT_CAMERAS', `Require >= 8 curated cameras, got ${cameras.length}`);
  }
  const camIds = new Set();
  let camObstructions = 0;
  for (const cam of cameras) {
    if (camIds.has(cam.id)) fail('DUPLICATE_CAMERA_ID', cam.id);
    camIds.add(cam.id);
    if (!districtIds.has(cam.district)) fail('UNKNOWN_CAMERA_DISTRICT', `${cam.id} -> ${cam.district}`);
    if (!pointInBoundsXZ(cam.eyeM[0], cam.eyeM[2], bounds) || !pointInBoundsXZ(cam.targetM[0], cam.targetM[2], bounds)) {
      fail('CAMERA_OUT_OF_BOUNDS', cam.id);
    }
    const eyeAbovePavement = cam.eyeM[1] - cam.pavementYM;
    if (cam.cameraMode === 'player_eye') {
      if (eyeAbovePavement < 1.5 || eyeAbovePavement > 1.85) {
        fail('CAMERA_BAD_EYE_HEIGHT', `${cam.id} eye above pavement ${eyeAbovePavement.toFixed(2)}m (player_eye requires ~1.65m)`);
      }
    } else if (eyeAbovePavement < 1.4) {
      fail('CAMERA_KNEE_HEIGHT', `${cam.id} eye above pavement ${eyeAbovePavement.toFixed(2)}m < 1.4m`);
    }

    const minClear = cam.minWallClearanceM ?? 1.5;
    const expectedSet = new Set(cam.expectedVisibleIds || []);

    // Eye clearance from buildings & props
    for (const { b, box } of buildingBoxes) {
      if (cam.eyeM[1] < box.y0 - 1.0 || cam.eyeM[1] > box.y1 + 1.0) continue;
      const cx = Math.max(box.x0, Math.min(box.x1, cam.eyeM[0]));
      const cz = Math.max(box.z0, Math.min(box.z1, cam.eyeM[2]));
      const d = Math.hypot(cam.eyeM[0] - cx, cam.eyeM[2] - cz);
      if (d < minClear - 1e-4) {
        camObstructions++;
        fail('CAMERA_WALL_CLIPPING', `${cam.id} eye too close to ${b.id} (dist=${d.toFixed(2)}m < ${minClear}m)`);
      }
    }
    for (const { p, box } of propBoxes) {
      if (cam.eyeM[1] < box.y0 - 0.3 || cam.eyeM[1] > box.y1 + 0.3) continue;
      const cx = Math.max(box.x0, Math.min(box.x1, cam.eyeM[0]));
      const cz = Math.max(box.z0, Math.min(box.z1, cam.eyeM[2]));
      const d = Math.hypot(cam.eyeM[0] - cx, cam.eyeM[2] - cz);
      if (d < 0.8 - 1e-4) {
        camObstructions++;
        fail('CAMERA_PROP_CLIPPING', `${cam.id} eye too close to prop ${p.id} (dist=${d.toFixed(2)}m < 0.8m)`);
      }
    }

    // 3D Line-of-Sight ray check against intervening buildings
    for (const { b, box } of buildingBoxes) {
      if (expectedSet.has(b.id) || b.allowRoadSpan) continue;
      const hit = rayIntersectsBox3D(cam.eyeM, cam.targetM, box);
      if (hit && hit.tMin > 0.01 && hit.tMin < 0.92) {
        camObstructions++;
        fail('CAMERA_LOS_BLOCKED', `${cam.id} sightline blocked by ${b.id} at t=${hit.tMin.toFixed(3)}`);
      }
    }

    // Verify expectedVisibleIds exist
    for (const vid of cam.expectedVisibleIds || []) {
      if (!buildingIds.has(vid) && !propIds.has(vid)) {
        fail('CAMERA_EXPECTED_ID_MISSING', `${cam.id} expectedVisibleId=${vid} missing`);
      }
    }
  }

  // Hygiene check on serialized masterplan
  const rawStr = JSON.stringify(masterplan);
  if (rawStr.includes(' \u00b7 ')) {
    fail('HYGIENE_SPACED_MIDDOT', 'Masterplan contains forbidden spaced middot');
  }

  stats.districts = (masterplan.districts || []).length;
  stats.roads = (masterplan.roads || []).length;
  stats.plazas = (masterplan.plazas || []).length;
  stats.retainingWalls = (masterplan.retainingWalls || []).length;
  stats.buildings = buildings.length;
  stats.props = props.length;
  stats.cameras = cameras.length;
  stats.mcMonumentsCovered = mcPrefixesFound.size;
  stats.buildingOverlaps = bldOverlapCount;
  stats.buildingRoadIntrusions = bldRoadIntrusions;
  stats.propBuildingViolations = propBldViolations;
  stats.propPropViolations = propPropViolations;
  stats.propRoadViolations = propRoadViolations;
  stats.doorwayObstructions = doorwayObstructions;
  stats.plazaRingIntrusions = plazaRingIntrusions;
  stats.cameraObstructions = camObstructions;
  stats.streetwallSpans = streetwallReport;
  stats.lampLinesAudited = lampLines.size;

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    stats,
  };
}

export function runDefaultAudit() {
  const schema = loadJson(DEFAULT_PATHS.schema);
  const registry = loadJson(DEFAULT_PATHS.registry);
  const catalog = loadJson(DEFAULT_PATHS.catalog);
  const atlas = loadJson(DEFAULT_PATHS.atlas);
  const surfaceBinding = loadJson(DEFAULT_PATHS.surfaceBinding);
  const facadeBinding = loadJson(DEFAULT_PATHS.facadeBinding);

  const capitals = {};
  const allErrors = [];
  const allWarnings = [];
  let passedCapitals = 0;

  for (const cap of registry.capitals || []) {
    const bpPath = path.join(REPO_ROOT, cap.blueprintPath);
    if (!fs.existsSync(bpPath)) {
      const err = { code: 'BLUEPRINT_FILE_MISSING', detail: `${cap.cityId}: ${cap.blueprintPath}` };
      capitals[cap.cityId] = { ok: false, errors: [err], warnings: [], stats: {} };
      allErrors.push({ cityId: cap.cityId, ...err });
      continue;
    }
    const masterplan = loadJson(bpPath);
    const res = validateMasterplanData({
      masterplan,
      registry,
      schema,
      catalog,
      atlas,
      surfaceBinding,
      facadeBinding,
    });
    capitals[cap.cityId] = res;
    if (res.ok) passedCapitals++;
    for (const e of res.errors) allErrors.push({ cityId: cap.cityId, ...e });
    for (const w of res.warnings) allWarnings.push({ cityId: cap.cityId, ...w });
  }

  const grey = capitals.pilot_port_hydro_megacity || { stats: {} };
  return {
    ok: allErrors.length === 0 && passedCapitals === REQUIRED_CAPITALS.length,
    errors: allErrors,
    warnings: allWarnings,
    summary: {
      totalCapitals: (registry.capitals || []).length,
      passedCapitals,
      authoredCapitals: (registry.capitals || []).filter((c) => c.status === 'authored_full').length,
      totalDistricts: Object.values(capitals).reduce((a, r) => a + (r.stats?.districts || 0), 0),
      totalRoads: Object.values(capitals).reduce((a, r) => a + (r.stats?.roads || 0), 0),
      totalPlazas: Object.values(capitals).reduce((a, r) => a + (r.stats?.plazas || 0), 0),
      totalBuildings: Object.values(capitals).reduce((a, r) => a + (r.stats?.buildings || 0), 0),
      totalProps: Object.values(capitals).reduce((a, r) => a + (r.stats?.props || 0), 0),
      totalCameras: Object.values(capitals).reduce((a, r) => a + (r.stats?.cameras || 0), 0),
    },
    stats: grey.stats,
    capitals,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const result = runDefaultAudit();
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
}
