import { distancePointToSegment2D } from '../HubTopology.js';
import { classifyFootprint } from './SettlementTopology.js';

const cellM = 250;
const radiusM = 12;
const spacingM = 80;
const maxSlope = 0.35;
const byId = (a, b) => a.campId < b.campId ? -1 : a.campId > b.campId ? 1 : 0;

function segmentDistance(p, a, b) {
  return distancePointToSegment2D(p.x, p.z, a.x, a.z, b.x, b.z);
}

function side(a, b, p) {
  return Math.sign((b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x));
}

export function canPursue(topology, from, to) {
  for (const p of [from, to]) {
    if (classifyFootprint(topology, { center: p, radiusM: 0 }).ring === 'R0') return false;
  }
  for (const sites of [topology.fixed, topology.secondary, topology.frontier]) {
    if (sites.some(site => segmentDistance(site.center, from, to) <= site.radiusM)) return false;
  }
  for (const { vertices, marginM } of topology.protectedPolygons) {
    let a = vertices.at(-1);
    for (const b of vertices) {
      // Proper crossings plus endpoint distances cover tangency, collinear
      // overlap and clearance along the rounded corners of an inflated zone.
      if ((side(from, to, a) * side(from, to, b) < 0 && side(a, b, from) * side(a, b, to) < 0)
        || segmentDistance(a, from, to) <= marginM
        || segmentDistance(from, a, b) <= marginM || segmentDistance(to, a, b) <= marginM) return false;
      a = b;
    }
  }
  return true;
}

function permitted(site, y, progress, tide) {
  if (!site?.walkable || !Number.isFinite(site.slope) || site.slope < 0 || site.slope > maxSlope
    || !Number.isFinite(site.waterLevelM) || y <= site.waterLevelM
    || typeof site.biomeId !== 'string' || !site.biomeId.trim()) return false;
  const tags = site.features ?? [];
  const biome = site.biomeId.toLowerCase();
  if (tags.includes('relay_camp') || tags.includes('protected')) return false;
  if (biome === 'coastal' || tags.includes('reef_cave')) {
    if (tide?.isLowTide !== true && String(tide?.phase ?? tide).toLowerCase() !== 'low') return false;
  }
  if (biome === 'volcanic' || biome === 'volcano') {
    if (!tags.includes('fissure') && !tags.includes('lava_fissure')) return false;
  }
  const shaft = tags.find(tag => tag.startsWith('shaft:'));
  if (shaft && !progress.discoveredSideShaftIds?.includes(shaft.slice(6))) return false;
  const floorTag = tags.find(tag => /^(?:floor:|F)\d+$/.test(tag));
  if (biome === 'deepwell' || tags.includes('deepwell') || floorTag || shaft) {
    const floor = floorTag ? Number(floorTag.replace(/^\D+/, '')) : progress.floor;
    if (!Number.isInteger(floor) || floor < 1 || floor > 100
      || !(floor <= progress.deepestReachedFloor || progress.unlockedShortcutFloors?.includes(floor))) return false;
  }
  return true;
}

// Probe the interior on a 2 m grid, plus the rim and each actual seat.
// The terrain port supplies point samples, while topology is checked analytically.
const probes = [];
for (let x = -radiusM; x <= radiusM; x += 2) {
  for (let z = -radiusM; z <= radiusM; z += 2) {
    if ((x || z) && x*x + z*z <= radiusM*radiusM) probes.push([x, z]);
  }
}
for (let i = 0; i < 48; i++) {
  const angle = i * Math.PI / 24;
  probes.push([radiusM * Math.cos(angle), radiusM * Math.sin(angle)]);
}

function campAnchors(campId, center, capacity, ruin) {
  const positions = [
    ['bed', -6, 0, capacity, true], ['fire', 0, 0, 4, false],
    ['lookout', 10, 0, 1, false], ['route', 0, 8, capacity, false],
    ['shelter', 0, -6, capacity, true],
  ];
  if (ruin) positions.splice(2, 0, ['guard', -8, 4, 2, true]);
  return positions.map(([kind, dx, dz, slots, roofed]) => ({
    id: campId + ':' + kind, kind,
    pos: { x: center.x + dx, y: center.y, z: center.z + dz }, slots, roofed,
  }));
}

export function planRegion({ region, topology, roll, sampleTerrain, progress = {}, tide, densityByRing = {} }) {
  const { regionId, min, max } = region;
  if (![min.x, min.y, min.z, max.x, max.y, max.z].every(Number.isFinite)
    || min.x >= max.x || min.z >= max.z) throw new RangeError('Invalid region');
  const valid = new Map();
  // Include one spacing halo before applying ownership. Each world cell has
  // one stable candidate and contributes its area in square kilometres.
  const start = v => Math.floor((v - spacingM) / cellM);
  const end = v => Math.floor((v + spacingM) / cellM);
  for (let i = start(min.x); i <= end(max.x); i++) {
    for (let j = start(min.z); j <= end(max.z); j++) {
      const campId = `camp:${min.y}:${i}:${j}`;
      const draw = key => roll(campId + ':' + key);
      const center = { x: (i + draw('x')) * cellM, y: min.y, z: (j + draw('z')) * cellM };
      const { ring, density, blocked, allowedTiers } = classifyFootprint(topology, { center, radiusM });
      const perKm2 = densityByRing[ring] ?? density;
      if (!Number.isFinite(perKm2) || perKm2 < 0) throw RangeError('Invalid camp density');
      if (blocked || draw('density') >= perKm2 * (cellM / 1000) ** 2) continue;
      const site = sampleTerrain(center);
      if (Number.isFinite(site?.heightM)) center.y = site.heightM;
      if (!permitted(site, center.y, progress, tide)) continue;
      const { biomeId } = site;
      const ruin = /^ruins?$/i.test(biomeId) || site.features?.includes('ruin');
      const capacity = 4 + Math.floor(draw('capacity') * 5);
      const anchors = campAnchors(campId, center, capacity, ruin);
      const safe = pos => {
        const sample = sampleTerrain(pos);
        return sample?.biomeId === biomeId && permitted(sample, sample.heightM ?? pos.y, progress, tide);
      };
      if (!anchors.every(a => safe(a.pos))
        || !probes.every(([x, z]) => safe({ x: center.x + x, y: center.y, z: center.z + z }))) continue;
      for (const anchor of anchors) anchor.pos.y = sampleTerrain(anchor.pos).heightM ?? center.y;
      const spawn = { regionId, campId, biomeId, ring, allowedTiers, center, radiusM, capacity, anchors };
      valid.set(campId, { i, j, priority: draw('priority'), spawn });
    }
  }

  // Only local priority minima survive. Unlike a greedy loaded-list pass,
  // this rule cannot propagate a distant tie across a region boundary.
  const result = [];
  for (const { i, j, priority, spawn } of valid.values()) {
    const { x, z } = spawn.center;
    if (x < min.x || x >= max.x || z < min.z || z >= max.z) continue;
    let lost = false;
    for (let u = i - 1; u <= i + 1; u++) {
      for (let v = j - 1; v <= j + 1; v++) {
        const other = valid.get(`camp:${min.y}:${u}:${v}`);
        if (!other || other.priority > priority
          || (other.priority === priority && byId(other.spawn, spawn) >= 0)) continue;
        const p = other.spawn.center;
        if (Math.hypot(x - p.x, z - p.z) < spacingM) lost = true;
      }
    }
    if (!lost) result.push(spawn);
  }
  return result.sort(byId);
}
