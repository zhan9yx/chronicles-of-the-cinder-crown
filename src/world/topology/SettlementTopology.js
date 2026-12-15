import {
  createPlacedHubInstance, distancePointToPolygon2D, distancePointToSegment2D,
  listHubAnchors,
} from '../HubTopology.js';
import { getFixedHubSitePlan } from '../FixedHubSitePlans.js';

// Same fallback origins as main._createFallbackHubTopology. Seeded worlds pass
// the registry's placements, since site plans themselves use local coordinates.
const origins = {
  hub_grand_freeport: { x: 45, y: 2.5, z: 620 },
  capital_morningstar_dawncrest: { x: 238, y: 8.5, z: 396 },
  capital_emeraldbough_whitebirch: { x: 922, y: 14, z: 79 },
  capital_copperanvil_ironvein: { x: -631, y: 18, z: 100 },
  capital_ironthorn_frostgate: { x: -84, y: 22, z: -730 },
};

function point(p) {
  if (![p?.x, p?.y ?? 0, p?.z].every(Number.isFinite)) throw new TypeError('Invalid position');
  return { x: p.x, y: p.y ?? 0, z: p.z };
}

function distance(value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError('Invalid distance');
  return value;
}

function settlement(site) {
  return {
    center: point(site.center ?? site.pos ?? site.worldOrigin ?? site),
    radiusM: distance(site.radiusM ?? site.coreRadiusM ?? site.radius ?? 0),
    bufferM: distance(site.bufferM ?? 900),
  };
}

function fixedCore(site) {
  const plan = getFixedHubSitePlan(site);
  if (!plan) throw new TypeError('Unknown fixed hub');
  // Frozen site plans have a local (0, 0, 0) origin, not a placement.
  const placement = site === plan ? { worldOrigin: origins[plan.hubId] } : site.placement ?? site;
  const center = point(placement.worldOrigin ?? placement.center ??
    (placement.x != null ? placement : placement.origin ?? origins[plan.hubId]));
  const worldYawRad = placement.worldYawRad ?? placement.yawRad ?? placement.origin?.yawRad ?? 0;
  if (!Number.isFinite(worldYawRad)) throw new TypeError('Invalid hub yaw');
  const hub = createPlacedHubInstance(plan.hubId, { worldOrigin: center, worldYawRad });
  return {
    hubId: hub.hubId, center, radiusM: plan.suppressionRadiusM,
    zones: hub.worldProtectedZones.map(zone => ({
      vertices: zone.worldVertices, marginM: hub.proceduralBuildingExclusionMarginM,
    })),
  };
}

function roadSegments(road) {
  const points = (Array.isArray(road) ? road : road.points ?? [
    road.from ?? road.a ?? { x: road.ax, z: road.az },
    road.to ?? road.b ?? { x: road.bx, z: road.bz },
  ]).map(point);
  if (points.length < 2) throw new TypeError('Road needs two endpoints');
  const halfWidthM = distance(road.halfWidthM ?? road.halfWidth ?? (road.widthM ?? road.widthMeters ?? 0) / 2);
  return points.slice(1).map((b, i) => ({ a: points[i], b, halfWidthM }));
}

export function createSettlementTopology({
  fixed = listHubAnchors(), secondary = [], frontier = [], roads = [], protectedPolygons = [],
} = {}) {
  const cores = (fixed.listHubs?.() ?? fixed).map(fixedCore)
    .sort((a, b) => a.hubId < b.hubId ? -1 : a.hubId > b.hubId ? 1 : 0);
  const polygons = protectedPolygons.map(zone => {
    const vertices = (zone.worldVertices ?? zone.vertices ?? zone).map(point);
    if (vertices.length < 3) throw new TypeError('Invalid protected polygon');
    return { vertices, marginM: distance(zone.marginM ?? 0) };
  });
  return {
    fixed: cores, secondary: secondary.map(settlement), frontier: frontier.map(settlement),
    roads: roads.flatMap(roadSegments),
    protectedPolygons: [...polygons, ...cores.flatMap(core => core.zones)],
  };
}

const bands = [
  [0, []], [0.08, [0]], [0.45, [0, 1, 2]], [0.95, [0, 1, 2, 3, 4]],
];

function classification(index, reason = null) {
  const [density, tiers] = bands[index];
  return { ring: 'R' + index, density, allowedTiers: [...tiers], blocked: reason !== null, reason };
}

export function classifyFootprint(topology, footprint) {
  const { x, z } = point(footprint.center);
  const radius = distance(footprint.radiusM);
  let band = 3;
  for (const { vertices, marginM } of topology.protectedPolygons) {
    if (distancePointToPolygon2D(x, z, vertices) <= radius + marginM) {
      return classification(0, 'protected');
    }
  }
  for (const sites of [topology.fixed, topology.secondary, topology.frontier]) {
    for (const site of sites) {
      const gap = Math.hypot(x - site.center.x, z - site.center.z) - site.radiusM - radius;
      if (gap <= 0) return classification(0, 'settlement');
      if (sites === topology.frontier) {
        if (gap <= site.bufferM) band = Math.min(band, 2);
      } else if (gap <= (site.bufferM ?? 900)) {
        band = Math.min(band, gap <= 220 ? 1 : 2);
      }
    }
  }
  for (const { a, b, halfWidthM } of topology.roads) {
    const gap = distancePointToSegment2D(x, z, a.x, a.z, b.x, b.z) - radius;
    if (gap <= halfWidthM) return classification(1, 'road');
    if (gap <= 35) band = 1;
  }
  return classification(band);
}
