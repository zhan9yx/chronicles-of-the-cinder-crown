import { classifyFootprint } from '../topology/SettlementTopology.js';

const byId = (a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
const validId = id => typeof id === 'string' && id.length && id.trim() === id;
const position = p => Number.isFinite(p?.x) && Number.isFinite(p.z) &&
  (p.y === undefined || Number.isFinite(p.y));

// Exact MacroWorldGraph keys replace the name guesses in WildernessStream.terrainAt.
// The host can also supply the existing WildernessPlanner point format directly.
const families = [
  ['volcanic', ['active_volcano', 'caldera_volcanic_basin', 'volcanic', 'volcano', 'lava_fissure']],
  ['swamp', ['sunken_marsh_ruins', 'marsh', 'swamp']],
  ['frost', ['snow_mountain', 'alpine_snowline_peak', 'frost', 'tundra']],
  ['coastal', ['ocean_coast', 'coastal_bluff_cliff', 'coastal_headland_fjord_shelf', 'coastal', 'beach']],
  ['ruin', ['ruin', 'ruins']],
];

export function terrain(s) {
  if (!s || s.biomeId !== undefined) return s;
  if (!validId(s.biome) || s.biome.toLowerCase() === 'unknown' || !Number.isFinite(s.walkableY ?? s.height)) return null;
  const keys = [s.biome, s.macroZone, s.landform];
  const family = families.find(([, ids]) => keys.some(k => ids.includes(k)));
  const fissure = keys.includes('fissure') || keys.includes('lava_fissure');
  return {
    biomeId: family?.[0] ?? s.biome, heightM: s.walkableY ?? s.height,
    slope: s.cliffiness, waterLevelM: s.waterY, walkable: s.isWater === false && s.isLava === false,
    isWater: s.isWater, anchorId: s.anchorId, roadFactor: s.roadFactor,
    features: s.features ?? (fissure ? ['fissure'] : []),
    tide: s.tide, progress: s.progress, clearanceM: s.clearanceM,
  };
}

// Same two-metre interior grid and 48 rim directions as planRegion at 12 m.
// Larger sites subdivide arcs. Sample lazily to stop on the first unsafe point.
function* probes({ center, radiusM, anchors = [] }, sample) {
  const at = (dx, dz) => terrain(sample({ x: center.x + dx, y: center.y, z: center.z + dz }));
  for (const anchor of anchors) {
    const ground = terrain(sample(anchor.pos));
    yield ground;
    // Only the private copy of an accepted activity point follows the ground.
    anchor.pos = { ...anchor.pos, y: ground.heightM ?? center.y };
  }
  if (radiusM === 0) return;
  const extent = Math.floor(radiusM / 2) * 2;
  for (let x = -extent; x <= extent; x += 2) {
    for (let z = -extent; z <= extent; z += 2) {
      if ((x || z) && x*x + z*z <= radiusM*radiusM) yield at(x, z);
    }
  }
  const count = 48 * Math.ceil(Math.PI * radiusM / 48);
  for (let i = 0; i < count; i++) {
    const angle = 2 * Math.PI * i / count;
    if (i % (count / 4) === 0) {
      if (radiusM !== extent) yield at(radiusM * Math.round(Math.cos(angle)), radiusM * Math.round(Math.sin(angle)));
    } else yield at(radiusM * Math.cos(angle), radiusM * Math.sin(angle));
  }
}

function validSite({ center, radiusM, regionId, yawRad, anchors = [] }) {
  return position(center) && Number.isFinite(radiusM) && radiusM >= 0 && Number.isSafeInteger(Math.ceil(radiusM)) &&
    (regionId === undefined || validId(regionId)) && (yawRad === undefined || Number.isFinite(yawRad)) &&
    Array.isArray(anchors) && Array.from(anchors).every(a => position(a?.pos) &&
      Math.hypot(a.pos.x - center.x, a.pos.z - center.z) <= radiusM);
}

// Halo copies may arrive with different property order. Conflicting copies of
// one placement ID cannot be resolved by taking whichever region loaded first.
function sameData(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' ||
      Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && sameData(a[k], b[k]));
}

function inspect(site, { rules, topology, sample, occupied, roll, use }) {
  if (!validSite(site)) return { reason: 'invalid_site' };
  const zone = classifyFootprint(topology, site);
  if (zone.blocked) return { reason: zone.reason };
  // The macro graph can reuse a sample object on the very next query.
  const ground = { ...terrain(sample(site.center)) };
  const center = { ...site.center, y: ground.heightM === undefined ? site.center.y : ground.heightM };
  const placed = { ...site, center };
  if (site.anchors) placed.anchors = site.anchors.map(a => ({ ...a }));
  const clearances = new Map();
  function checkClearance(margin) {
    if (!clearances.has(margin)) {
      const radiusM = site.radiusM + margin;
      if (!Number.isFinite(radiusM)) return 'clearance';
      const padded = margin ? classifyFootprint(topology, { center, radiusM }) : zone;
      let denied = padded.reason;
      if (!denied && occupied(placed, margin) !== false) denied = 'occupied';
      clearances.set(margin, denied);
    }
    return clearances.get(margin);
  }
  const verdict = rules.evaluate(placed, {
    ...zone, use, terrain: ground, probes: probes(placed, sample), checkClearance,
  });
  if (!verdict.ok) return { reason: verdict.reason };
  // planRegion already encodes use, elevation and absolute cell in each camp ID.
  const key = use === 'camp' && site.id.startsWith('camp:') ? site.id :
    JSON.stringify([site.regionId ?? null, site.id, use]);
  const priority = roll(key + ':priority');
  if (!Number.isFinite(priority) || priority < 0 || priority >= 1) return { reason: 'roll' };
  let clearance = 0;
  for (const [margin, denied] of clearances) if (!denied) clearance = Math.max(clearance, margin);
  return {
    priority, clearance,
    placement: { ...placed, biomeId: ground.biomeId, ring: zone.ring,
      allowedTiers: zone.allowedTiers, ruleIds: verdict.ruleIds },
  };
}

function conflicts(a, b, use, occupied) {
  const left = a.placement, right = b.placement;
  const d = Math.hypot(left.center.x - right.center.x, left.center.z - right.center.z);
  if (d === 0 || (use === 'camp' && d < 80)) return true;
  const margin = Math.max(a.clearance, b.clearance);
  if (d >= left.radiusM + right.radiusM + margin) return false;
  if (left.yawRad !== undefined || right.yawRad !== undefined) {
    return occupied(left, margin, right) !== false;
  }
  return true;
}

/**
 * Pass the region and its neighbour halo together, then retain owned centres.
 * roll is world-seeded. sample(pos) can include tide and progress at the centre.
 * occupied(site, clearanceM, other?) checks the scene or a rotated pair.
 * No reservations or spawns survive a call.
 */
export function placementCandidates({ rules, sites, topology, sample, occupied, roll, use }) {
  if (!Array.isArray(sites) || !topology || !validId(use) ||
      ![rules?.evaluate, sample, occupied, roll].every(f => typeof f === 'function')) {
    throw TypeError('Invalid placement inputs');
  }
  const unique = new Map(), duplicates = new Set();
  for (const site of sites) {
    if (!validId(site?.id)) throw TypeError('Missing placement identity');
    if (!unique.has(site.id)) unique.set(site.id, site);
    else if (!sameData(unique.get(site.id), site)) duplicates.add(site.id);
  }
  const accepted = [], rejected = [], candidates = [];
  const ports = { rules, topology, sample, occupied, roll, use };
  for (const site of [...unique.values()].sort(byId)) {
    const result = duplicates.has(site.id) ? { reason: 'duplicate_id' } : inspect(site, ports);
    if (result.reason) rejected.push({ id: site.id, reason: result.reason });
    else candidates.push(result);
  }
  // Local minima, including neighbours that themselves lose a conflict. A
  // greedy accepted-list pass can propagate changes beyond the supplied halo.
  for (const candidate of candidates) {
    const lost = candidates.some(other => (other.priority < candidate.priority ||
      (other.priority === candidate.priority && byId(other.placement, candidate.placement) < 0)) &&
      conflicts(candidate, other, use, occupied));
    if (lost) rejected.push({ id: candidate.placement.id, reason: 'conflict' });
    else accepted.push(candidate.placement);
  }
  return { accepted, rejected: rejected.sort(byId) };
}
