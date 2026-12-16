import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { compileSiteRules } from '../placement/SiteRules.js';
import { placementCandidates, terrain } from '../placement/PlacementCandidates.js';
import {
  canonicalRegionKey,
  createSiteRoll,
  siteSubject,
} from '../placement/SiteSubjects.js';
import { distancePointToPolygon2D, distancePointToSegment2D } from '../HubTopology.js';
import { classifyFootprint } from './SettlementTopology.js';

const cellM = 250;
const radiusM = 12;
const spacingM = 80;
const maxSlope = 0.35;
const compareStr = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const byId = (a, b) => compareStr(a.campId, b.campId);
const bySiteId = (a, b) => compareStr(a.siteId, b.siteId);
const validToken = s => typeof s === 'string' && s.length > 0 && s.trim() === s;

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

function compileCorridors(raw = []) {
  if (!Array.isArray(raw)) throw new TypeError('Invalid reserved corridors');
  return raw.map(entry => {
    if (!entry || typeof entry !== 'object') throw new TypeError('Invalid corridor');
    const verts = entry.worldVertices ?? entry.vertices;
    if (Array.isArray(verts)) {
      if (verts.length < 3 || !verts.every(v => Number.isFinite(v?.x) && Number.isFinite(v?.z))) {
        throw new TypeError('Invalid corridor polygon');
      }
      const marginM = entry.marginM ?? 0;
      if (!Number.isFinite(marginM) || marginM < 0) throw new RangeError('Invalid corridor margin');
      return { kind: 'polygon', vertices: verts.map(v => ({ x: v.x, z: v.z })), marginM };
    }
    const a = entry.a ?? entry.from;
    const b = entry.b ?? entry.to;
    if (!Number.isFinite(a?.x) || !Number.isFinite(a?.z) || !Number.isFinite(b?.x) || !Number.isFinite(b?.z)) {
      throw new TypeError('Invalid corridor segment');
    }
    const halfWidthM = entry.halfWidthM ?? entry.halfWidth ?? (entry.widthM ?? 0) / 2;
    if (!Number.isFinite(halfWidthM) || halfWidthM < 0) throw new RangeError('Invalid corridor width');
    return { kind: 'segment', a: { x: a.x, z: a.z }, b: { x: b.x, z: b.z }, halfWidthM };
  });
}

function corridorBlocked(corridors, site, margin) {
  if (!corridors.length) return false;
  const { center, radiusM: r } = site;
  const pad = r + margin;
  for (const c of corridors) {
    if (c.kind === 'polygon') {
      if (distancePointToPolygon2D(center.x, center.z, c.vertices) <= pad + c.marginM) return true;
    } else if (segmentDistance(center, c.a, c.b) <= pad + c.halfWidthM) {
      return true;
    }
  }
  return false;
}

function pickWeighted(specs, drawValue) {
  let total = 0;
  for (const s of specs) {
    const w = s.weight ?? 1;
    if (!Number.isFinite(w) || w <= 0) throw new RangeError('Invalid spec weight');
    total += w;
  }
  const target = drawValue * total;
  let acc = 0;
  for (const s of specs) {
    acc += s.weight ?? 1;
    if (target < acc) return s;
  }
  return specs[specs.length - 1];
}

function specMatchesTerrain(spec, ground, moisture01) {
  if (spec.biomes && !spec.biomes.includes(ground.biomeId)) return false;
  if (spec.minMoisture01 !== undefined && !(Number.isFinite(moisture01) && moisture01 >= spec.minMoisture01)) {
    return false;
  }
  if (spec.maxMoisture01 !== undefined && !(Number.isFinite(moisture01) && moisture01 <= spec.maxMoisture01)) {
    return false;
  }
  const features = ground.features ?? [];
  if (spec.requiredFeatures && !spec.requiredFeatures.every(tag => features.includes(tag))) return false;
  if (spec.forbiddenFeatures && spec.forbiddenFeatures.some(tag => features.includes(tag))) return false;
  return true;
}

function resolveEnvContext(generation, center, ground, regionKey) {
  if (typeof generation.environment !== 'function') return {};
  const res = generation.environment({ center, terrain: ground, regionKey });
  if (res == null) return {};
  if (typeof res === 'object' && Object.hasOwn(res, 'ambientC')) return { environment: res };
  return { environmentInput: res };
}

function planGeneratedRegion({ region, topology, sampleTerrain, progress, tide, densityByRing, generation }) {
  const { regionId, min, max } = region;
  if (![min?.x, min?.y, min?.z, max?.x, max?.y, max?.z].every(Number.isFinite)
    || min.x >= max.x || min.z >= max.z || min.y > max.y || !validToken(regionId)) {
    throw new RangeError('Invalid region');
  }
  if (typeof sampleTerrain !== 'function') throw new TypeError('Expected sampleTerrain function');
  const domainId = region.domainId ?? region.regionKey?.domainId ?? generation.domainId ?? 0;
  const floorId = region.floorId ?? region.regionKey?.floorId ?? generation.floorId ?? 0;
  const worldId = generation.worldId ?? region.worldId ?? region.regionKey?.worldId;
  const generatorVersion = generation.generatorVersion ?? 2;
  const stream = generation.stream ?? 'ecology';
  const regionKey = canonicalRegionKey({ worldId, domainId, floorId, regionId });
  if (regionKey.ok === false) throw new RangeError('Invalid region key: ' + regionKey.reason);

  // Scope the roll seed by (domainId, floorId, layerY) instead of requesting regionId so
  // shared halo candidates across adjacent regions evaluate identically in any load order.
  const layerY = min.y === 0 ? 0 : min.y;
  const roller = createSiteRoll({
    worldId: regionKey.worldId,
    worldSeed: generation.worldSeed,
    generatorVersion,
    domainId: regionKey.domainId,
    floorId: regionKey.floorId,
    regionId: JSON.stringify(['layer', regionKey.domainId, regionKey.floorId, layerY]),
    stream,
    streams: generation.streams ?? null,
    scope: 'wilderness_plan',
  });
  if (roller.ok === false) throw new RangeError('Invalid site generation: ' + roller.reason);
  const draw = (key, purpose, ordinal = 0) => {
    const value = roller.roll(key, purpose, ordinal);
    if (typeof value !== 'number') throw new RangeError(value?.reason ?? 'roll');
    return value;
  };

  const corridors = compileCorridors(generation.reservedCorridors);
  const userOccupied = typeof generation.occupied === 'function' ? generation.occupied : () => false;
  const occupied = (site, margin, other) => {
    if (other === undefined && corridorBlocked(corridors, site, margin)) return true;
    return userOccupied(site, margin, other) !== false;
  };
  const sample = p => {
    const raw = sampleTerrain(p);
    const point = raw ? terrain(raw) : null;
    return point ? { ...point, tide, progress } : null;
  };
  const owned = ({ x, y, z }) => x >= min.x && x < max.x && z >= min.z && z < max.z
    && (min.y === max.y || (y >= min.y && y < max.y));

  // Optional named-stream camp generation when no resource specs/rules are provided.
  const specsRaw = generation.specs;
  if ((!Array.isArray(specsRaw) || !specsRaw.length) && !generation.rules && (generation.use ?? 'camp') === 'camp') {
    const gCellM = generation.cellM ?? cellM;
    const gRadiusM = generation.radiusM ?? radiusM;
    const gSpacingM = generation.spacingM ?? spacingM;
    if (!Number.isFinite(gCellM) || gCellM <= 0 || !Number.isFinite(gRadiusM) || gRadiusM < 0
      || !Number.isFinite(gSpacingM) || gSpacingM < 0) throw new RangeError('Invalid generation metrics');
    const sites = [], biomes = new Set();
    const start = v => Math.floor((v - gSpacingM) / gCellM);
    const end = v => Math.floor((v + gSpacingM) / gCellM);
    for (let i = start(min.x); i <= end(max.x); i++) {
      for (let j = start(min.z); j <= end(max.z); j++) {
        const campId = `camp:${generatorVersion}:${regionKey.domainId}:${regionKey.floorId}:${layerY}:${i}:${j}`;
        const center = { x: (i + draw(campId, 'x')) * gCellM, y: layerY, z: (j + draw(campId, 'z')) * gCellM };
        const { ring, density, blocked, allowedTiers } = classifyFootprint(topology, { center, radiusM: gRadiusM });
        const perKm2 = densityByRing[ring] ?? density;
        if (!Number.isFinite(perKm2) || perKm2 < 0) throw new RangeError('Invalid camp density');
        if (blocked || draw(campId, 'density') >= perKm2 * (gCellM / 1000) ** 2) continue;
        const ground = terrain(sampleTerrain(center));
        if (!ground || typeof ground.biomeId !== 'string' || !ground.biomeId.trim()) continue;
        if (Number.isFinite(ground.heightM)) {
          if (min.y < max.y && (ground.heightM < min.y || ground.heightM >= max.y)) continue;
          center.y = ground.heightM;
        }
        biomes.add(ground.biomeId);
        const { biomeId } = ground;
        const ruin = /^ruins?$/i.test(biomeId) || ground.features?.includes('ruin');
        const capacity = 4 + Math.floor(draw(campId, 'capacity') * 5);
        const anchors = campAnchors(campId, center, capacity, ruin);
        sites.push({ id: campId, campId, biomeId, ring, allowedTiers, center, radiusM: gRadiusM, capacity, anchors });
      }
    }
    if (!sites.length) return [];
    const rules = compileSiteRules([{ id: 'camp', uses: ['camp'], biomes: [...biomes], requires: [], forbids: [],
      maxSlope, clearanceM: 0, rings: ['R1', 'R2', 'R3'] }]);
    const { accepted } = placementCandidates({
      sites, topology, roll: key => draw(key, 'priority'), rules, use: 'camp', occupied, sample,
    });
    return accepted.filter(s => owned(s.center)).map(({ id, ruleIds, ...spawn }) => {
      const envCtx = resolveEnvContext(generation, spawn.center, null, regionKey);
      const subj = siteSubject(
        { siteId: spawn.campId, regionId, domainId: regionKey.domainId, floorId: regionKey.floorId,
          generatorVersion, use: 'camp', biomeId: spawn.biomeId, ring: spawn.ring,
          center: spawn.center, radiusM: spawn.radiusM, capacity: spawn.capacity, ruleIds },
        { worldId: regionKey.worldId, regionKey, generatorVersion, bound: false, ...envCtx }
      );
      if (subj.ok === false) throw new RangeError('Invalid site subject: ' + subj.reason);
      return { ...spawn, regionId, regionKey, domainId: regionKey.domainId, floorId: regionKey.floorId,
        generatorVersion, subject: subj };
    }).sort(byId);
  }

  const gCellM = generation.cellM ?? 16;
  const defaultRadiusM = generation.radiusM ?? 1;
  const defaultSpacingM = generation.spacingM ?? 0;
  if (!Number.isFinite(gCellM) || gCellM <= 0 || !Number.isFinite(defaultRadiusM) || defaultRadiusM < 0
    || !Number.isFinite(defaultSpacingM) || defaultSpacingM < 0) throw new RangeError('Invalid generation metrics');
  if (!Array.isArray(specsRaw) || !specsRaw.length) throw new TypeError('Expected non-empty site specs');

  let compiledRules;
  let maxClearanceM = generation.maxClearanceM ?? 0;
  if (!Number.isFinite(maxClearanceM) || maxClearanceM < 0) throw new RangeError('Invalid maxClearanceM');
  if (typeof generation.rules?.evaluate === 'function') {
    compiledRules = generation.rules;
  } else if (Array.isArray(generation.rules)) {
    compiledRules = compileSiteRules(generation.rules);
    for (const r of generation.rules) {
      if (Number.isFinite(r?.clearanceM) && r.clearanceM > maxClearanceM) maxClearanceM = r.clearanceM;
    }
  } else {
    throw new TypeError('Expected compiled or raw site rules');
  }

  const defaultUse = generation.use ?? 'forage';
  if (!validToken(defaultUse)) throw new TypeError('Invalid default use');
  const specsByUse = new Map();
  const seenSpecs = new Set();
  let maxRadiusM = defaultRadiusM;
  for (const spec of specsRaw) {
    if (!spec || typeof spec !== 'object' || !validToken(spec.id) || seenSpecs.has(spec.id)) {
      throw new TypeError('Invalid or duplicate site spec');
    }
    seenSpecs.add(spec.id);
    const use = spec.use ?? defaultUse;
    if (!validToken(use)) throw new TypeError('Invalid spec use');
    const r = spec.radiusM ?? defaultRadiusM;
    if (!Number.isFinite(r) || r < 0) throw new RangeError('Invalid spec radius');
    if (r > maxRadiusM) maxRadiusM = r;
    if (!specsByUse.has(use)) specsByUse.set(use, []);
    specsByUse.get(use).push(spec);
  }
  for (const list of specsByUse.values()) list.sort((a, b) => compareStr(a.id, b.id));

  const haloM = Math.max(defaultSpacingM, maxRadiusM * 2 + maxClearanceM);
  const start = v => Math.floor((v - haloM) / gCellM);
  const end = v => Math.floor((v + haloM) / gCellM);
  const results = [];

  for (const use of [...specsByUse.keys()].sort(compareStr)) {
    const useSpecs = specsByUse.get(use);
    const candidates = [];
    const metaById = new Map();
    for (let i = start(min.x); i <= end(max.x); i++) {
      for (let j = start(min.z); j <= end(max.z); j++) {
        const siteId = JSON.stringify([generatorVersion, regionKey.domainId, regionKey.floorId, layerY, use, i, j]);
        const center = { x: (i + draw(siteId, 'x')) * gCellM, y: layerY, z: (j + draw(siteId, 'z')) * gCellM };
        const raw = sampleTerrain(center);
        const ground = raw ? terrain(raw) : null;
        if (!ground || typeof ground.biomeId !== 'string' || !ground.biomeId.trim()) continue;
        if (Number.isFinite(ground.heightM)) {
          if (min.y < max.y && (ground.heightM < min.y || ground.heightM >= max.y)) continue;
          center.y = ground.heightM;
        }
        const moisture01 = Number.isFinite(raw?.moisture01)
          ? raw.moisture01
          : Number.isFinite(ground.moisture01) ? ground.moisture01 : undefined;
        const eligible = useSpecs.filter(s => specMatchesTerrain(s, ground, moisture01));
        if (!eligible.length) continue;
        const spec = pickWeighted(eligible, draw(siteId, 'spec'));
        const chance = spec.chance ?? (spec.density !== undefined
          ? spec.density * (gCellM / 1000) ** 2 : (generation.chance ?? 1));
        if (!Number.isFinite(chance) || chance < 0) throw new RangeError('Invalid site chance');
        if (chance <= 0 || (chance < 1 && draw(siteId, 'chance') >= chance)) continue;
        const sRadiusM = spec.radiusM ?? defaultRadiusM;
        if (classifyFootprint(topology, { center, radiusM: sRadiusM }).blocked) continue;
        const yawRad = (draw(siteId, 'yaw') * 2 - 1) * Math.PI;
        const age = Math.floor(draw(siteId, 'age') * 3);
        const competition = draw(siteId, 'competition');
        metaById.set(siteId, { spec, ground, moisture01, yawRad, age, competition });
        // Omit regionId during placementCandidates so cross-border halo priority hashes match identically.
        candidates.push({
          id: siteId,
          center,
          radiusM: sRadiusM,
          ...(spec.useOrientedFootprint === true ? { yawRad } : {}),
        });
      }
    }
    if (!candidates.length) continue;
    const { accepted } = placementCandidates({
      sites: candidates,
      topology,
      roll: key => draw(key, 'priority'),
      rules: compiledRules,
      use,
      occupied,
      sample,
    });
    for (const placed of accepted) {
      if (!owned(placed.center)) continue;
      const meta = metaById.get(placed.id);
      if (!meta) continue;
      const { spec, ground, moisture01, yawRad, age, competition } = meta;
      const safeSpec = spec.id.replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 64);
      const placementId = `v${generatorVersion}/${safeSpec}/${computeDeterministicHash128(placed.id).slice(0, 16)}`;
      const features = Array.isArray(ground.features) ? [...ground.features] : [];
      const capabilities = Array.isArray(spec.capabilities) ? [...spec.capabilities] : [];
      const bound = spec.bound !== undefined ? Boolean(spec.bound) : validToken(spec.itemId);
      const edible = Boolean(spec.edible === true || spec.food === true);
      const descriptor = {
        siteId: placed.id,
        regionId,
        domainId: regionKey.domainId,
        floorId: regionKey.floorId,
        generatorVersion,
        use,
        biomeId: placed.biomeId,
        ring: placed.ring,
        center: { x: placed.center.x, y: placed.center.y, z: placed.center.z },
        radiusM: placed.radiusM,
        ruleIds: placed.ruleIds,
        features,
        ...(Number.isFinite(ground.slope) ? { slope: ground.slope } : {}),
        ...(moisture01 !== undefined ? { moisture01 } : {}),
        ...(validToken(spec.species) ? { species: spec.species } : {}),
        ...(validToken(spec.itemId) ? { itemId: spec.itemId } : {}),
        ...(validToken(spec.cardId) ? { cardId: spec.cardId } : {}),
        ...(validToken(spec.portId) ? { portId: spec.portId } : {}),
        ...(Array.isArray(spec.from) ? { from: [...spec.from] } : {}),
        ...(Array.isArray(spec.conditions) ? { conditions: [...spec.conditions] } : {}),
        ...(spec.durability !== undefined ? { durability: spec.durability } : {}),
        ...(spec.portions !== undefined ? { portions: spec.portions } : {}),
        ...(spec.requiresCut !== undefined ? { requiresCut: Boolean(spec.requiresCut) } : {}),
        ...(spec.perennial !== undefined ? { perennial: Boolean(spec.perennial) } : {}),
        ...(Array.isArray(spec.tags) ? { tags: [...spec.tags] } : {}),
        bound,
        edible,
        capabilities,
      };
      const envCtx = resolveEnvContext(generation, descriptor.center, ground, regionKey);
      const subj = siteSubject(descriptor, {
        worldId: regionKey.worldId,
        regionKey,
        generatorVersion,
        bound,
        edible,
        capabilities,
        ...envCtx,
      });
      if (subj.ok === false) throw new RangeError('Invalid site subject: ' + subj.reason);
      results.push({
        ...descriptor,
        id: placed.id,
        placementId,
        specId: spec.id,
        regionKey,
        allowedTiers: placed.allowedTiers,
        at: [placed.center.x, placed.center.y, placed.center.z],
        yawRad,
        age,
        food: edible,
        ...(spec.regrowMs !== undefined ? { regrowMs: spec.regrowMs } : {}),
        habitat: {
          competition,
          exposure: Number.isFinite(ground.slope) ? ground.slope : 0,
          moisture: moisture01 !== undefined ? moisture01 : 0.5,
        },
        subject: subj,
      });
    }
  }
  return results.sort(bySiteId);
}

export function planRegion({
  region, topology, roll, sampleTerrain, progress = {}, tide, densityByRing = {}, generation = null,
}) {
  if (generation != null && generation.enabled === true) {
    return planGeneratedRegion({ region, topology, sampleTerrain, progress, tide, densityByRing, generation });
  }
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
