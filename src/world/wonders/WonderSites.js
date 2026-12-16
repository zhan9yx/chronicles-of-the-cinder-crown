import { createRegionRngStreams } from '../generation/WorldRngStreams.js';
import { terrain } from '../placement/PlacementCandidates.js';
import { classifyFootprint, createSettlementTopology } from '../topology/SettlementTopology.js';

const kinds = new Set(['arch', 'mesa', 'gorge']);
const token = s => typeof s === 'string' && s.length > 0 && s.trim() === s;
const triple = p => Array.isArray(p) && p.length === 3 && Array.from(p).every(Number.isFinite);
const byId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

// NaturalBiomesAndWonders falls back to raw.worldPos and reports the unsolved
// pool key instead of a matched domain. Equal coordinates alone are NOT a miss.
const unsolvedPools = new Set([
  'sea_stacks', 'sea_arch', 'shipwreck', 'coastal_basalt', 'volcano_caldera',
  'volcano_fumarole', 'volcano_travertine', 'plateau_escarpment', 'plateau_bridge',
  'snow_glacier', 'lake_0', 'lake_1', 'lake_2', 'lake_3', 'river_oxbow', 'sandstone_arch',
  'willow_marsh', 'elder_oak', 'karst_waterfall', 'windmill_knoll', 'myconid_cenote',
  'travertine_hills', 'wyrm_fossil',
]);

function declarations(candidates) {
  const ids = new Set();
  return Array.from(candidates, row => {
    const { id, kind, regionId, extent } = row;
    if (!token(id) || !token(kind) || ids.has(id)) throw TypeError('Invalid or duplicate wonder id/kind');
    ids.add(id);
    if (!kinds.has(kind)) return { id, kind };
    if ((regionId !== undefined && !token(regionId)) || !triple(extent) || extent.some(n => n <= 0) ||
        !Number.isFinite(Math.hypot(extent[0], extent[2]))) throw TypeError('Invalid wonder bounds or region ' + id);
    return { id, kind, regionId, extent: Object.freeze([...extent]) };
  }).sort(byId);
}

function calibrationIndex(rows) {
  if (!Array.isArray(rows)) throw TypeError('Expected a wonder calibration table');
  const index = new Map();
  for (const row of rows) {
    if (!token(row?.id) || index.has(row.id)) throw TypeError('Invalid or duplicate calibration id');
    const { id, worldPos, seed = 0 } = row;
    const center = worldPos === undefined ? row.center : [worldPos?.x, worldPos?.y, worldPos?.z];
    if (unsolvedPools.has(row.causalDomain) || row.ok === false) {
      index.set(id, { reason: 'no_match' });
    } else if (!triple(center) || !Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
      index.set(id, { reason: 'invalid_calibration' });
    } else {
      index.set(id, { center: Object.freeze([...center]), seed });
    }
  }
  return index;
}

function topologyFor(world) {
  const sites = world.getMacroSettlementPlacements?.() ?? [];
  const fixed = world.getHubTopology?.() ?? world.fixedCoreHubs;
  return createSettlementTopology({
    fixed: fixed ?? [],
    secondary: sites.mediumTowns && fixed ? [...sites.mediumTowns, ...(sites.neutralEnclaves ?? [])] : sites,
    frontier: sites.smallVillages ?? [],
    roads: world.getRoadNetworkGraph?.()?.edges ?? world.roads ?? [],
  });
}

function checkSite(site, macroWorld, topology, allowed) {
  const [x, y, z] = site.center;
  const [dx, , dz] = site.extent;
  const edge = Math.max(Math.abs(x) + dx, Math.abs(z) + dz);
  const limit = macroWorld.halfSize ?? Infinity;
  if (!Number.isFinite(edge) || edge > limit || !Number.isFinite(Math.abs(y) + site.extent[1])) return 'bounds';
  // The calibrated catalogue radius may be smaller than the new field. Protect
  // even its corners and let SiteRules request additional clearance per rule.
  const center = { x, y, z }, radiusM = Math.hypot(dx, dz);
  const zone = classifyFootprint(topology, { center, radiusM });
  if (zone.blocked) return zone.reason;
  const ground = terrain(macroWorld.sampleMacro(x, z));
  if (!ground) return 'unknown_terrain';
  const verdict = allowed(site, {
    ...zone, use: 'wonder', macroWorld, terrain: { ...ground },
    checkClearance(margin) {
      if (!Number.isFinite(radiusM + margin) || edge + margin > limit) return 'clearance';
      if (!margin) return null;
      return classifyFootprint(topology, { center, radiusM: radiusM + margin }).reason;
    },
  });
  if (verdict === true || verdict?.ok === true) return null;
  return verdict?.ok === false && token(verdict.reason) ? verdict.reason : 'not_allowed';
}

/**
 * Host declarations are {id, kind, extent, regionId?}. Join by placement ID
 * against calibrate(macroWorld) once, keeping the full catalogue's competing
 * placements in its original order. No candidate coordinates or cached floors
 * participate. allowed(site, context) can be compileSiteRules(...).evaluate
 * or a synchronous host policy adding e.g. tide and bank probes.
 */
export function resolveWonderSites({ macroWorld, worldSeed, generatorVersion, candidates, calibrate, allowed }) {
  if (!token(worldSeed) || !Number.isSafeInteger(generatorVersion) || generatorVersion < 1 ||
      !Array.isArray(candidates) || ![macroWorld?.sampleMacro, calibrate, allowed].every(f => typeof f === 'function') ||
      (macroWorld.seed !== undefined && macroWorld.seed !== worldSeed) ||
      (macroWorld.halfSize !== undefined && !(Number.isFinite(macroWorld.halfSize) && macroWorld.halfSize > 0))) {
    throw TypeError('Invalid wonder world or ports');
  }

  const accepted = [], rejected = [];
  let table, topology;
  for (const { id, kind, regionId, extent } of declarations(candidates)) {
    if (!kinds.has(kind)) {
      rejected.push({ id, reason: 'legacy_route' });
      continue;
    }
    table ??= calibrationIndex(calibrate(macroWorld));
    const point = table.get(id);
    if (!point || point.reason) {
      rejected.push({ id, reason: point?.reason ?? 'missing_calibration' });
      continue;
    }
    const { center } = point;
    // Match WildernessStream's outer-region ownership, including negative
    // coordinates. A neighbouring chunk requesting the field is not its owner.
    const owner = regionId ?? 'outer/' + Math.floor(center[0] / 250) + '/' + Math.floor(center[2] / 250);
    const rng = createRegionRngStreams({ worldSeed, generatorVersion, regionId: owner });
    const seed = rng.terrain.fork(JSON.stringify(['wonder', id, kind, point.seed])).nextUint32();
    const site = Object.freeze({ id, kind, center, seed, extent });
    topology ??= topologyFor(macroWorld);
    const reason = checkSite(site, macroWorld, topology, allowed);
    if (reason) rejected.push({ id, reason });
    else accepted.push(site);
  }
  return { accepted, rejected };
}
