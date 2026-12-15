import { compileSiteRules } from '../placement/SiteRules.js';
import { placementCandidates } from '../placement/PlacementCandidates.js';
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
  const sites = [], biomes = new Set();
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
      if (typeof site?.biomeId!=='string' || !site.biomeId.trim()) continue;
      biomes.add(site.biomeId);
      const { biomeId } = site;
      const ruin = /^ruins?$/i.test(biomeId) || site.features?.includes('ruin');
      const capacity = 4 + Math.floor(draw('capacity') * 5);
      const anchors = campAnchors(campId, center, capacity, ruin);
      sites.push({ id:campId, regionId, campId, biomeId, ring, allowedTiers, center, radiusM, capacity, anchors });
    }
  }
  if (!sites.length) return [];
  const rules = compileSiteRules([{id:'camp',uses:['camp'],biomes:[...biomes],requires:[],forbids:[],
    maxSlope,clearanceM:0,rings:['R1','R2','R3']}]);
  const {accepted} = placementCandidates({sites,topology,roll,rules,use:'camp',occupied:()=>false,
    sample:p=>({...sampleTerrain(p),tide,progress})});
  return accepted.filter(({center:{x,z}})=>x>=min.x && x<max.x && z>=min.z && z<max.z)
    .map(({id,ruleIds,...spawn})=>spawn).sort(byId);
}
