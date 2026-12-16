import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { DeterministicPrngStream } from '../generation/WorldRngStreams.js';
import { WORLD_HALF_M } from '../MacroWorldGraph.js';
import { compileSiteRules } from '../placement/SiteRules.js';
import {
  WONDER_ARCHETYPES as types, calibrateGeologicalWondersWithMacroWorld as calibrate, placeGeologicalWonder,
} from '../expansions/NaturalBiomesAndWonders.js';
import { resolveWonderSites } from './WonderSites.js';
import { planWonder } from './WonderPlan.js';
import { createWonderScope } from './WonderScope.js';
import { createWonderTerrain } from './WonderTerrain.js';
import { buildWonderRelief } from './WonderRelief.js';

const routes = new Map([
  [types.COASTAL_SEA_ARCH_TIDAL_POOLS, 'arch'],
  [types.PLATEAU_WINDERODED_STONE_BRIDGE, 'mesa'],
  [types.WATERFALL_PILLAR_ARCH, 'gorge'],
]);
const land = compileSiteRules([{
  id: 'exposed_rock', uses: ['wonder'], maxSlope: 0.35, clearanceM: 1,
  requires: [], forbids: [], rings: ['R1', 'R2', 'R3'],
  biomes: ['highland_meadow', 'autumn_oak_wood', 'alpine_pine_ridge', 'broken_badlands', 'river_gorge'],
}]);

function allowed(site, ctx) {
  if (site.kind !== 'arch') return land.evaluate(site, ctx);
  // A tidal reef is submerged at high tide. The dry-land policy for camps
  // rejects water, so apply the surf-zone policy inside R's same exclusions.
  const { terrain, macroWorld } = ctx;
  const [x,,z] = site.center;
  const sea = macroWorld.seaLevel;
  const s = macroWorld.sampleMacro(x, z);
  if (terrain.anchorId || terrain.roadFactor > 0.1 || s.isLava || s.isLake || !Number.isFinite(sea) ||
      Math.abs(s.height - sea) > 1.5 || ctx.checkClearance(1)) return { ok: false, reason: 'not_reef' };
  const water = [[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]].some(([dx, dz]) => {
    const p = macroWorld.sampleMacro(x + dx, z + dz);
    return p.isWater && p.waterY === sea;
  });
  return water || { ok: false, reason: 'no_tide' };
}

function survey(world, site) {
  const [x, y, z] = site.center;
  const radius = site.extent[0];
  const probe = Math.round(radius * 0.6);
  const gradient = [world.sampleMacro(x - probe, z).height - world.sampleMacro(x + probe, z).height,
    world.sampleMacro(x, z - probe).height - world.sampleMacro(x, z + probe).height];
  const slope = Math.hypot(...gradient);
  const downhillXZ = slope ? gradient.map(v => v / slope) : [0, 1];
  const profile = { downhillXZ, widthM: radius * 1.7, depthM: radius * 2, waterY: null };
  if (site.kind === 'arch') {
    profile.waterY = world.seaLevel;
    profile.widthM = Math.min(19, profile.widthM);
  } else if (site.kind === 'gorge') {
    const dropM = Math.min(radius * 0.24, Math.max(2, slope));
    profile.dropM = dropM;
    profile.waterY = y - dropM / 2;
    profile.widthM = radius * 1.2;
  }
  return profile;
}

function snapshot(worldSeed, generatorVersion, placements) {
  const sites = placements.map(({ id, x, y, z, seed, site, profile }) =>
    site ? { id, center: [x, y, z], seed, kind: site.kind, extent: site.extent, profile } :
      { id, center: [x, y, z], seed });
  return { worldSeed, generatorVersion, sites };
}

function readState(state, worldSeed, catalogue, seaLevel) {
  if (state == null) return null;
  if (state.worldSeed !== worldSeed || ![1, 2].includes(state.generatorVersion) ||
      !Array.isArray(state.sites) || state.sites.length > catalogue.length) {
    throw TypeError('Invalid wonder world or generator version');
  }
  const saved = new Map(state.sites.map(row => [row.id, row]));
  if (saved.size !== state.sites.length) throw TypeError('Duplicate wonder placement');
  const centers = new Set();
  for (const row of catalogue) {
    const prior = saved.get(row.id);
    const kind = state.generatorVersion === 2 && routes.get(row.archetype);
    if (!prior && kind) continue;
    if (!prior || !Array.isArray(prior.center) || prior.center.length !== 3 ||
        !Array.from(prior.center).every(n => Number.isFinite(n) && Math.abs(n) <= WORLD_HALF_M) ||
        !Number.isInteger(prior.seed) || prior.seed < 0 || prior.seed > 0xffffffff ||
        (kind && prior.kind !== kind) || (!kind && prior.kind !== undefined)) {
      throw TypeError('Invalid saved wonder ' + row.id);
    }
    const [x, y, z] = prior.center, key = x + ',' + z;
    if (centers.has(key)) throw TypeError('Duplicate wonder location');
    centers.add(key);
    if (!kind) continue;
    const { waterY, dropM } = prior.profile ?? {};
    if ((kind === 'arch' && waterY !== seaLevel) || (kind === 'mesa' && waterY !== null) ||
        (kind === 'gorge' && (!Number.isFinite(dropM) || waterY !== y - dropM / 2))) {
      throw TypeError('Invalid saved water level ' + row.id);
    }
  }
  return saved;
}

/**
 * Undefined starts the current generator. Null is an unversioned save whose
 * director always used the original map, even when its selected seed differed.
 * Keep that generation on its old route on every subsequent save and reload.
 */
export function createWonderWorld({ macroWorld, seedInt, worldSeed, state, materials }) {
  const generatorVersion = state === undefined ? 2 : state === null ? 1 : state.generatorVersion;
  const catalogue = calibrate(generatorVersion === 1 ? null : macroWorld);
  const prior = readState(state, worldSeed, catalogue, macroWorld.seaLevel);
  const version = { worldSeed, generatorVersion };
  const candidates = [];
  const table = [];
  for (const row of catalogue) {
    const kind = generatorVersion === 2 && routes.get(row.archetype);
    if (!kind || (prior && !prior.has(row.id))) continue;
    const radius = kind === 'gorge' ? 18 : row.footprintRadius;
    candidates.push({ id: row.id, kind, extent: [radius, 12, radius] });
    const saved = prior?.get(row.id);
    table.push(saved ? { id: row.id, seed: row.seed, center: saved.center } : row);
  }
  const { accepted, rejected } = resolveWonderSites({
    ...version, macroWorld, candidates, calibrate: () => table, allowed,
  });
  const byId = new Map(accepted.map(site => [site.id, site]));
  const placements = [], fields = new Map();
  for (const row of catalogue) {
    const saved = prior?.get(row.id);
    if (generatorVersion === 1 || !routes.has(row.archetype)) {
      const seed = (row.seed ^ seedInt) >>> 0;
      if (saved && saved.seed !== seed) throw TypeError('Wrong wonder seed ' + row.id);
      placements.push(placeGeologicalWonder(row, saved?.center ?? [row.x, row.y, row.z], seed));
      continue;
    }
    const site = byId.get(row.id);
    if (!site) continue;
    if (saved && (saved.seed !== site.seed || !Array.isArray(saved.extent) ||
        saved.extent.length !== 3 || site.extent.some((v, i) => v !== saved.extent[i]))) {
      throw TypeError('Wrong site seed or bounds ' + row.id);
    }
    const profile = saved ? structuredClone(saved.profile) : survey(macroWorld, site);
    const rng = new DeterministicPrngStream(String(site.seed), { streamName: 'terrain' });
    const plan = planWonder(site, { rng, profile });
    const field = plan.ok === false ? plan : createWonderTerrain(plan, macroWorld);
    if (field.ok === false) {
      rejected.push({ id: row.id, reason: field.reason });
      continue;
    }
    fields.set(site.id, field);
    placements.push({ ...placeGeologicalWonder(row, site.center, site.seed, true),
      footprintRadius: Math.hypot(site.extent[0], site.extent[2]), site, profile, plan, watercourse: field.route });
  }
  if (prior && placements.length !== prior.size) throw TypeError('Saved wonder site unavailable');
  const data = JSON.stringify(snapshot(worldSeed, generatorVersion, placements));
  const identity = Object.freeze({ generatorVersion, digest: computeDeterministicHash128(data) });
  const scope = createWonderScope({
    ...version, build: site => buildWonderRelief(fields.get(site.id), materials),
  });
  const chunks = new Map(), mounted = new Map();
  const tileId = (cx, cz) => cz * 65536 + cx;
  for (const field of fields.values()) {
    for (const key of field.chunks) {
      const id = tileId(...key.split(',').map(Number));
      if (chunks.has(id)) throw TypeError('Overlapping wonder tiles for ' + field.plan.id);
      chunks.set(id, field);
    }
  }
  const atChunk = (cx, cz) => chunks.get(tileId(cx, cz));
  function column(x, z) {
    return atChunk(Math.floor(x / 16), Math.floor(z / 16))?.column(x, z) ?? null;
  }
  function setChunkLoaded(key, loaded) {
    const tile = mounted.get(key);
    if (tile) tile.visible = !loaded;
    if (!loaded) {
      const [cx, cz] = key.split(',').map(Number);
      atChunk(cx, cz)?.forgetChunk(cx, cz);
    }
  }
  return {
    placements, rejected, identity, fields, column, atChunk, setChunkLoaded,
    serialize: () => JSON.parse(data),
    queryCollidersInAabb(bounds) {
      const colliders = [];
      for (const field of fields.values()) field.collectColliders(bounds, colliders);
      return colliders;
    },
    async acquire(site) {
      const lease = await scope.acquire(site, 1);
      if (!lease.instance) return lease;
      const { group } = lease.instance;
      function attach(loadedChunks) {
        for (const tile of group.children) {
          const key = tile.userData.chunkKey;
          mounted.set(key, tile);
          tile.visible = !loadedChunks.has(key);
        }
      }
      return { group, attach, release() {
        for (const tile of group.children) {
          const key = tile.userData.chunkKey;
          if (mounted.get(key) === tile) mounted.delete(key);
        }
        lease.release();
      } };
    },
    dispose() {
      scope.dispose();
      mounted.clear();
      for (const field of fields.values()) field.dispose();
      fields.clear();
      chunks.clear();
    },
  };
}
