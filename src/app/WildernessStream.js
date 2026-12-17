import { createSettlementTopology } from '../world/topology/SettlementTopology.js';
import { worldSight } from './WorldSight.js';
import { families } from '../ai/ecology/FamilyCatalog.js';
import { terrain } from '../world/placement/PlacementCandidates.js';
import { knownFoodFromSites } from '../world/placement/SiteSubjects.js';
import { motionTerrain } from '../core/creature_motion/MotionTerrain.js';
import { FamilyRuntime } from './FamilyRuntime.js';
import { worldRegistry } from '../content/world_registry/index.js';
import { catalogLoadout } from '../ai/ecology/MoveRepertoire.js';
import { canPursue,planRegion } from '../world/topology/WildernessPlanner.js';
import { CampSimulation } from '../ai/ecology/CampSimulation.js';
import { resolveFrameGameSec } from '../ai/DecisionPolicy.js';
import { forageRequests } from '../ai/ecology/ForageRequests.js';
import { rollCamp } from '../ai/ecology/VariantSpawner.js';
import { createCharacter } from '../rules/DnD5eCombatAndSpells.js';
import { buildSlimeExemplar } from '../core/creature_motion/SlimeExemplar.js';
import { projectCampPressure } from '../domain/world/DormantRegion.js';
import { regionSubjectKey } from '../world/regions/RegionSubjectKey.js';

const distance = (a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const plainPoint = p => p && Number.isFinite(p.x) && Number.isFinite(p.z)
  ? { x: p.x, y: Number.isFinite(p.y) ? p.y : 0, z: p.z } : null;
const cleanZero = v => (v === 0 ? 0 : v);
const DEFAULT_FORAGE_SPEED_MPS = 1.55;
const MAX_FORAGE_HISTORY = 1024;
const DEFAULT_ACTOR_LIST_LIMIT = 16;
const MAX_ACTOR_LIST_LIMIT = 64;
const DEFAULT_ACTOR_LIST_RADIUS_M = 48;
const MAX_ACTOR_LIST_RADIUS_M = 140;
const MAX_CAMP_RECEIPTS = 64;
const EMPTY_ACTORS = Object.freeze([]);
const LOCOMOTION_CLIPS = new Set(['walk', 'run', 'prowl', 'backstep', 'swim', 'fly_flap', 'fly_glide']);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const RETRYABLE_FORAGE_REASONS = new Set([
  'out_of_range', 'not_arrived', 'too_far', 'stale', 'busy', 'occupied', 'lost_reservation', 'source_conflict',
]);
const DENIED_FORAGE_REASONS = new Set([
  'denied', 'unauthorized', 'no_access', 'forbidden', 'unsupported', 'unbound', 'unbound_source',
  'guest_authority', 'invalid_actor', 'no_inventory', 'missing_inventory', 'inventory_full', 'INVENTORY_FULL',
]);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isTrimmedString = (v, max = 256) => typeof v === 'string' && v.length > 0 && v.length <= max && v.trim() === v;
const compareCodePoint = (a, b) => {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i), cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
};

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object' || DANGEROUS_KEYS.has(key)) return { ok: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, value: undefined };
  return { ok: true, value: desc.value };
}

function isThenable(value) {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return false;
  if (hasOwn(value, 'then')) {
    const desc = Object.getOwnPropertyDescriptor(value, 'then');
    return Boolean(desc && hasOwn(desc, 'value') && typeof desc.value === 'function');
  }
  try {
    return typeof value.then === 'function';
  } catch {
    return false;
  }
}

function readActorListQuery(raw, defaultDomainId, defaultFloorId) {
  const input = raw === undefined ? {} : raw;
  if (input === null || typeof input !== 'object' || Array.isArray(input)) return null;
  const proto = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return null;
  for (const k of Reflect.ownKeys(input)) {
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
  }
  const cField = readOwnData(input, 'center');
  if (!cField.ok || !cField.value || typeof cField.value !== 'object' || Array.isArray(cField.value)) return null;
  const cx = readOwnData(cField.value, 'x');
  const cy = readOwnData(cField.value, 'y');
  const cz = readOwnData(cField.value, 'z');
  if (!cx.ok || !cy.ok || !cz.ok || typeof cx.value !== 'number' || !Number.isFinite(cx.value) ||
      typeof cz.value !== 'number' || !Number.isFinite(cz.value)) return null;
  const yVal = cy.value === undefined ? 0 : cy.value;
  if (typeof yVal !== 'number' || !Number.isFinite(yVal)) return null;

  const dField = readOwnData(input, 'domainId');
  const fField = readOwnData(input, 'floorId');
  const lField = readOwnData(input, 'limit');
  const mField = readOwnData(input, 'maxDistanceM');
  const rField = readOwnData(input, 'radiusM');
  if (!dField.ok || !fField.ok || !lField.ok || !mField.ok || !rField.ok) return null;

  const domainId = dField.value === undefined ? defaultDomainId : dField.value;
  const floorId = fField.value === undefined ? defaultFloorId : fField.value;
  if (!Number.isSafeInteger(domainId) || !Number.isSafeInteger(floorId)) return null;

  const rawLimit = lField.value === undefined ? DEFAULT_ACTOR_LIST_LIMIT : lField.value;
  if (!Number.isSafeInteger(rawLimit) || rawLimit < 0) return null;
  const limit = Math.min(rawLimit, MAX_ACTOR_LIST_LIMIT);

  const rawRadius = mField.value !== undefined ? mField.value : rField.value;
  const radiusVal = rawRadius === undefined ? DEFAULT_ACTOR_LIST_RADIUS_M : rawRadius;
  if (typeof radiusVal !== 'number' || !Number.isFinite(radiusVal) || radiusVal < 0) return null;
  const radius = Math.min(radiusVal, MAX_ACTOR_LIST_RADIUS_M);

  return {
    cx: cleanZero(cx.value),
    cy: cleanZero(yVal),
    cz: cleanZero(cz.value),
    domainId: cleanZero(domainId),
    floorId: cleanZero(floorId),
    limit,
    radius,
  };
}

function readSpatialRevisionFrom(spatial) {
  if (!spatial || typeof spatial !== 'object') return undefined;
  try {
    if (typeof spatial.getRevision === 'function') {
      const rev = spatial.getRevision();
      return Number.isSafeInteger(rev) ? rev : undefined;
    }
    const rev = spatial.revision;
    return Number.isSafeInteger(rev) ? rev : undefined;
  } catch {
    return undefined;
  }
}

function failClosedSightProbe() {
  return Object.freeze({ ok: false, visible: false, reason: 'unverified' });
}

function resolveSpatialPort(game, ports) {
  if (hasOwn(ports, 'spatial')) return ports.spatial ?? null;
  return game?.worldPorts?.spatial ?? null;
}

function resolveEffectivePort(game, ports) {
  const ecologyFlag = typeof ports.seed?.ecology === 'boolean'
    ? ports.seed.ecology
    : (typeof game?.worldPorts?.seed?.ecology === 'boolean' ? game.worldPorts.seed.ecology : undefined);
  if (ecologyFlag === false) return null;
  if (hasOwn(ports, 'effective')) {
    return typeof ports.effective === 'function' ? ports.effective : null;
  }
  if (typeof ports.getEffective === 'function') return ports.getEffective;
  if (ecologyFlag === true) {
    if (typeof game?.worldPorts?.effective === 'function') return game.worldPorts.effective;
    if (typeof game?.worldPorts?.getEffective === 'function') return game.worldPorts.getEffective;
    if (typeof game?.worldBinding?.inspectActor === 'function') {
      return id => {
        const proj = game.worldBinding?.inspectActor?.(id);
        return proj && proj.ok !== false ? proj : null;
      };
    }
  }
  return null;
}

function rememberBounded(set, key, limit) {
  if (set.has(key)) return;
  if (set.size >= limit) set.delete(set.values().next().value);
  set.add(key);
}

function setBounded(map, key, value, limit) {
  if (map.has(key)) map.delete(key);
  else if (map.size >= limit) map.delete(map.keys().next().value);
  map.set(key, value);
}

function readOptionalIdList(raw) {
  if (!Array.isArray(raw) || Object.getPrototypeOf(raw) !== Array.prototype ||
      Reflect.ownKeys(raw).length !== raw.length + 1 || raw.length > 256) return null;
  const out = [];
  for (let i = 0; i < raw.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(raw, i);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value') || !isTrimmedString(desc.value)) return null;
    out.push(desc.value);
  }
  return out;
}

function readForageResult(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const proto = Object.getPrototypeOf(raw);
  if (proto !== Object.prototype && proto !== null) return null;
  for (const k of Reflect.ownKeys(raw)) {
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(raw, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
  }
  if (typeof raw.ok !== 'boolean') return null;
  const out = { ok: raw.ok };
  for (const [k, max] of [
    ['reason', 256], ['commandId', 256], ['actorId', 256], ['siteKey', 2048],
    ['worldId', 256], ['winnerId', 256], ['holderId', 256], ['ownerId', 256], ['eventId', 512],
  ]) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      if (!isTrimmedString(raw[k], max)) return null;
      out[k] = raw[k];
    }
  }
  for (const k of ['retryable', 'replay', 'idempotentReplay']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      if (typeof raw[k] !== 'boolean') return null;
      out[k] = raw[k];
    }
  }
  for (const k of ['loserIds', 'witnessIds']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      const list = readOptionalIdList(raw[k]);
      if (!list) return null;
      out[k] = list;
    }
  }
  for (const k of ['remaining', 'amount', 'day']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      if (!Number.isSafeInteger(raw[k]) || raw[k] < 0) return null;
      out[k] = raw[k] === 0 ? 0 : raw[k];
    }
  }
  for (const k of ['gameSec', 'readyAtMs']) {
    if (hasOwn(raw, k) && raw[k] !== undefined) {
      if (typeof raw[k] !== 'number' || !Number.isFinite(raw[k]) || raw[k] < 0) return null;
      out[k] = raw[k] === 0 ? 0 : raw[k];
    }
  }
  if (hasOwn(raw, 'ttlSec') && raw.ttlSec !== undefined) {
    if (typeof raw.ttlSec !== 'number' || !Number.isFinite(raw.ttlSec) || raw.ttlSec <= 0) return null;
    out.ttlSec = raw.ttlSec;
  }
  return out;
}
const names = {
  goblin_scavenger:'地精拾荒者',mossback_bear:'苔背熊',skeleton_warden:'守墓骷髅',
  lizardfolk_stalker:'蜥人猎手',mire_slime:'泥沼史莱姆',
};
const skins = {goblin_scavenger:'goblin_iron_raider',skeleton_warden:'sunken_crypt_skeleton_guard',
  mossback_bear:'bear',lizardfolk_stalker:'lizardfolk'};
const keyedRoll = seed=>key=>{
  let h = 2166136261;
  for (const c of seed+'/'+key) h = Math.imul(h ^ c.charCodeAt(0),16777619);
  h = Math.imul(h ^ h>>>16,0x7feb352d);
  return ((h ^ h>>>15)>>>0)/4294967296;
};

export function terrainAt(graph,p) {
  const s = graph.sampleMacro(p.x,p.z);
  // Lightweight custom graphs may omit flags for dry land. A missing biome or
  // height remains ineligible, and a sampled road always wins over a camp.
  const point=terrain({isWater:false,isLava:false,cliffiness:0,waterY:-1e4,...s});
  if (!point) return {walkable:false};
  return {...point,walkable:point.walkable && !(point.roadFactor>0.1 || point.anchorId)};
}

// Match macro biomes to the behaviour table without changing existing terrain keys or seed IDs.
const campTerrain={frost:'alpine_mountain',alpine_pine_ridge:'alpine_mountain',autumn_oak_wood:'forest',
  grassland:'alluvial_plain',highland_meadow:'rolling_hills',river_gorge:'river_network'};

function gameLowTide(game) {
  return game.worldClock.getHourOfDayFloat()%12 < 3;
}

function topologyFor(graph) {
  const sites = graph.getMacroSettlementPlacements?.() ?? [];
  return createSettlementTopology({
    fixed:graph.getHubTopology?.() ?? graph.fixedCoreHubs,
    secondary:[...(sites.mediumTowns ?? []),...(sites.neutralEnclaves ?? [])],
    frontier:sites.smallVillages ?? [],roads:(graph.roads ?? []).filter(r=>r.points?.length>1),
  });
}

export class WildernessStream {
  #seenParley = new Map();
  #campForageReceipts = new Map();
  #campPopulationBaseline = new Map();

  constructor(game,ports = {}) {
    this.game = game;
    this.graph = game.worldDirector?.macroGraph ?? game.macroGraph;
    this.ports = ports;
    this.roll = ports.roll ?? keyedRoll(game.seed);
    this.mounted = new Set();
    this.dormant = new Map();
    this.entities = new Map();
    this.awaitingVisual = new Set();
    this.goals = new Map();
    this.parleyOutcomes = new Map();
    this.sites = new Map();
    this.siteRegions = new Map();
    this.siteKey = null;
    this.lastFrame = null;
    this.lastSpatialRevision = undefined;
    this.lastPressureError = null;
    this.pressureErrors = new Map();
    this.hidden = false;
    this.forageEnabled = ports.forageRequests !== false;
    this.forageQueue = [];
    this.forageInFlight = new Map();
    this.forageSettled = new Set();
    this.activeForageDecisions = new Map();
    this.actorForageSeq = new Map();
    this.lastForageTick = null;
    this.foodEnabled = ports.observeFood !== false && (ports.siteGeneration?.enabled === true ||
      ports.sharePlantFood === true || typeof ports.siteFoodSource === 'function');
    this.spatial = resolveSpatialPort(game, ports);
    this.sightProbe = this.spatial
      ? (typeof this.spatial.check === 'function' ? this.spatial.check : failClosedSightProbe)
      : null;
    this.effective = resolveEffectivePort(game, ports);
    const worldId = this.siteWorldId();
    const domainId = Number.isSafeInteger(ports.domainId) ? cleanZero(ports.domainId) : 0;
    const floorId = Number.isSafeInteger(ports.floorId) ? cleanZero(ports.floorId) : 0;
    const species=ports.species ?? families.residents;
    this.species=species;
    const familyPorts = this.foodEnabled
      ? {
        ...ports,
        worldId,
        domainId,
        floorId,
        effective: this.effective,
        sightProbe: this.sightProbe,
        observeWild: id => {
          const origin = typeof ports.wildActorPos === 'function'
            ? ports.wildActorPos(id)
            : this.population?.actorPosition?.(id);
          return [...(ports.observeWild?.(id) ?? []), ...this.foodCuesFor(id, origin, 24)];
        },
      }
      : { ...ports, worldId, domainId, floorId, effective: this.effective, sightProbe: this.sightProbe };
    this.population=new FamilyRuntime(familyPorts,this.roll);
    this.loadouts=ports.loadouts ?? ((id,biome,tier,actor)=>catalogLoadout(species[id],biome,tier,actor,this.roll));
    this.camps = new CampSimulation({roll:this.roll,species,loadouts:this.loadouts,worldId,
      duties:ports.species?undefined:this.population.duties.bind(this.population),
      ...(typeof ports.campReachable === 'function' ? { reachable: ports.campReachable } : {}),
      ready:(id,skill)=>game.unifiedWorld?.battle?.ready(id,skill) ?? true,
      effective: this.effective,
      sightProbe: this.sightProbe,
      chooseIntent: typeof ports.chooseIntent === 'function' ? ports.chooseIntent : null,
      observe:id=>{
        const origin=this.entities.get(id)?.unit.position;
        const rev=this.lastSpatialRevision;
        const cues=this.players.filter(p=>p.alive).map(p=>{
          const cue={
            kind:'sight',sourceId:p.actorId,origin:p.pos,simMs:this.simMs,crouch:p.stealth,
            ...(Number.isSafeInteger(p.domainId) ? { domainId: p.domainId } : {}),
            ...(Number.isSafeInteger(p.floorId) ? { floorId: p.floorId } : {}),
            ...(Number.isSafeInteger(rev) ? { spatialRevision: rev } : {}),
          };
          // When a spatial sight probe is installed, let CampPerception invoke it so
          // occluded, cross-floor, cross-domain, stale, and unverified stay distinct.
          if (!this.sightProbe) {
            cue.occlusion=!worldSight(game,origin,p.pos,ports.visible);
          }
          return cue;
        });
        if (typeof ports.observeCamp === 'function') {
          const extra = ports.observeCamp(id);
          if (Array.isArray(extra)) cues.push(...extra);
        }
        if (this.foodEnabled && origin) {
          cues.push(...this.foodCuesFor(id,origin,12));
        }
        return cues;
      },
    });
  }

  stream(pos, frame = this.lastFrame) {
    if (!this.graph?.sampleMacro) return;
    const tile = v=>Math.floor(v/250), x=tile(pos.x), z=tile(pos.z);
    const tide=this.ports.tide?.() ?? {isLowTide:gameLowTide(this.game)};
    this.highTide=tide.isLowTide===false || (tide.phase ?? tide)==='high';
    const key = [x,z,tide.isLowTide ?? tide.phase ?? tide].join(',');
    const wantSites = this.ports.siteGeneration?.enabled === true;
    const campsStale = this.key!==key;
    const sitesStale = wantSites && this.siteKey!==key;
    if (!campsStale && !sitesStale) return;
    this.key = key;
    this.topology ??= this.ports.topology ?? topologyFor(this.graph);
    const samples=new Map();
    const sampleTerrain=p=>{
      const key=p.x+'/'+p.z;
      if (!samples.has(key)) samples.set(key,terrainAt(this.graph,p));
      return samples.get(key);
    };
    if (campsStale) {
    const spawns = [];
    for (let i=x-1;i<=x+1;i++) for (let j=z-1;j<=z+1;j++) {
      const region = {regionId:'outer/'+i+'/'+j,min:{x:i*250,y:0,z:j*250},max:{x:(i+1)*250,y:0,z:(j+1)*250}};
      spawns.push(...planRegion({region,topology:this.topology,roll:this.roll,
        sampleTerrain,tide,
        densityByRing:this.ports.densityByRing ?? {R1:0.15,R2:3,R3:7}}));
    }
    const wanted = new Set(spawns.map(s=>s.campId));
    for (const id of [...this.mounted]) if (!wanted.has(id)) {
      this.#syncCampPressure(id, 'unmount', frame);
      this.dormant.set(id,this.camps.unmount(id));
      this.mounted.delete(id);
      this.parleyOutcomes.delete(id);
      this.#seenParley.delete(id);
      this.#campPopulationBaseline.delete(id);
    }
    const claimed = this.camps.serialize().data.lords.map(l=>l.family);
    for (const s of spawns) if (!this.mounted.has(s.campId)) {
      let roster = this.dormant.get(s.campId);
      const isRemount = Boolean(roster);
      if (!roster) {
        const opts = {roll:this.roll,species:this.ports.species??families.camps,loadouts:this.loadouts,
          tierWeights:this.ports.tierWeights,worldRarity:{claimedWorldUniques:claimed}};
        if (!this.ports.species) s.biomeId=campTerrain[s.biomeId]??s.biomeId;
        roster = rollCamp(s,opts);
        if (!roster.actors.length && !roster.claims.length) continue;
        if (roster.claims.length) {
          opts.worldRarity.approvedClaims = roster.claims;
          roster = rollCamp(s,opts);
          claimed.push(...roster.appearances.filter(a=>a.tier===4).map(a=>a.speciesId));
        }
        // Use validated, dry interior points for the family's daily activity.
        // A content provider can replace these with actual scenery anchors.
        const family=roster.appearances[0]?.speciesId;
        const anchors=this.ports.campAnchors?.(s,family) ?? this.campsites(family,s);
        for (const a of anchors) {
          const site=sampleTerrain(a.pos);
          if (distance(a.pos,s.center)>s.radiusM-2 || !site.walkable || site.slope>0.35 ||
              !this.allowed(s.center,a.pos)) continue;
          s.anchors.push({...a,pos:{...a.pos,y:site.heightM}});
        }
        for (const [i,a] of roster.actors.entries()) {
          const angle = i*2*Math.PI/roster.actors.length;
          a.pos.x+=3*Math.cos(angle);
          a.pos.z+=3*Math.sin(angle);
          a.pos.y=terrainAt(this.graph,a.pos).heightM;
        }
      }
      this.camps.mount(s,roster);
      this.dormant.delete(s.campId);
      this.mounted.add(s.campId);
      this.#syncCampPressure(s.campId, isRemount ? 'remount' : 'mount', frame);
    }
    }
    if (sitesStale) this.streamSites(x,z,tide,sampleTerrain,key);
  }

  siteWorldId() {
    return this.ports.worldId ?? this.ports.siteGeneration?.worldId ?? this.game.activeWorldId ?? 'local';
  }

  streamSites(x,z,tide,sampleTerrain,key) {
    this.siteKey = key;
    const domainId = Number.isInteger(this.ports.domainId) ? this.ports.domainId : 0;
    const floorId = Number.isInteger(this.ports.floorId) ? this.ports.floorId : 0;
    const genCfg = this.ports.siteGeneration;
    const generation = {
      ...genCfg,
      worldId: genCfg.worldId ?? this.siteWorldId(),
      worldSeed: genCfg.worldSeed ?? String(this.game.seed ?? ''),
    };
    const nextSites = new Map();
    const nextRegions = new Map();
    const rawSample = p => {
      const base = this.graph.sampleMacro(p.x, p.z);
      const point = sampleTerrain(p);
      return Number.isFinite(base?.moisture01) ? { ...point, moisture01: base.moisture01 } : point;
    };
    const sampler = typeof genCfg.sampleTerrain === 'function' ? genCfg.sampleTerrain : rawSample;
    for (let i=x-1;i<=x+1;i++) for (let j=z-1;j<=z+1;j++) {
      const region = {
        regionId: 'outer/'+i+'/'+j, domainId, floorId,
        min: { x: i*250, y: 0, z: j*250 }, max: { x: (i+1)*250, y: 0, z: (j+1)*250 },
      };
      const planned = planRegion({ region, topology: this.topology, sampleTerrain: sampler, tide, generation });
      for (const site of planned) {
        if (nextSites.has(site.siteId)) continue;
        nextSites.set(site.siteId, site);
        const rKey = site.regionKey.encoded;
        if (!nextRegions.has(rKey)) nextRegions.set(rKey, new Set());
        nextRegions.get(rKey).add(site.siteId);
      }
    }
    for (const [id, prev] of this.sites) if (!nextSites.has(id)) this.ports.onSiteUnmount?.(prev);
    for (const [id, site] of nextSites) if (!this.sites.has(id)) this.ports.onSiteMount?.(site);
    this.sites = nextSites;
    this.siteRegions = nextRegions;
  }

  clearSites() {
    for (const site of this.sites.values()) this.ports.onSiteUnmount?.(site);
    this.sites.clear();
    this.siteRegions.clear();
    this.siteKey = null;
  }

  subjectFor(idOrKey,context={}) {
    if (this.disposed || typeof idOrKey !== 'string' || !idOrKey.trim()) return null;
    const live = this.game.atomicWorld?.plants?.subjectFor?.(idOrKey, context);
    if (live && live.ok !== false) return live;
    const direct = this.sites.get(idOrKey);
    if (direct?.subject) return direct.subject;
    for (const site of this.sites.values()) if (site.subject?.key === idOrKey) return site.subject;
    return null;
  }

  nearbyFood(origin,options={}) {
    const pt = !this.disposed ? plainPoint(origin) : null;
    if (!pt) return Object.freeze({ entries: Object.freeze([]), known: Object.freeze([]), cues: Object.freeze([]) });
    const maxDistanceM = options.maxDistanceM ?? 24;
    const domainId = options.domainId ?? (Number.isInteger(this.ports.domainId) ? this.ports.domainId : undefined);
    const floorId = options.floorId ?? (Number.isInteger(this.ports.floorId) ? this.ports.floorId : undefined);
    const candidates = [];
    const suppressedKeys = new Set();
    const plants = this.game.atomicWorld?.plants;
    if (plants && typeof plants.foodCandidates === 'function') {
      const live = plants.foodCandidates(pt, { ...options, maxDistanceM, domainId, floorId });
      for (const entry of live.candidates) candidates.push(entry);
      for (const key of live.suppressedKeys) suppressedKeys.add(key);
    }
    if (typeof this.ports.siteFoodSource === 'function') {
      const extra = this.ports.siteFoodSource(pt, options);
      if (extra) for (const entry of extra) candidates.push(entry);
    }
    for (const site of this.sites.values()) {
      if (distance(pt, site.center) <= maxDistanceM) {
        candidates.push({ subject: site.subject, position: site.center, owned: site.owned, ownerId: site.ownerId });
      }
    }
    const res = knownFoodFromSites(candidates, {
      origin: pt,
      maxDistanceM,
      domainId,
      floorId,
      frame: options.frame ?? this.lastFrame ?? undefined,
      simMs: options.simMs ?? this.simMs,
      observedAt: options.observedAt,
      expiresAt: options.expiresAt,
      ttlSec: options.ttlSec,
      canSee: options.canSee,
      suppressedKeys,
    });
    return res?.ok === false
      ? Object.freeze({ entries: Object.freeze([]), known: Object.freeze([]), cues: Object.freeze([]) })
      : res;
  }

  foodCuesFor(actorId,origin,maxDistanceM) {
    const pt = !this.disposed ? plainPoint(origin) : null;
    if (!pt) return [];
    const domainId = Number.isSafeInteger(this.lastFrame?.domainId) ? this.lastFrame.domainId
      : (Number.isSafeInteger(this.ports.domainId) ? this.ports.domainId : undefined);
    const floorId = Number.isSafeInteger(this.lastFrame?.floorId) ? this.lastFrame.floorId
      : (Number.isSafeInteger(this.ports.floorId) ? this.ports.floorId : undefined);
    const canSee = this.spatial
      ? p => worldSight(this.game, pt, p, this.ports.visible, {
        spatial: this.spatial,
        strict: true,
        ...(domainId !== undefined ? { domainId } : {}),
        ...(floorId !== undefined ? { floorId } : {}),
        ...(Number.isSafeInteger(this.lastSpatialRevision) ? { revision: this.lastSpatialRevision } : {}),
      })
      : p => worldSight(this.game, pt, p, this.ports.visible);
    const observedAt = this.lastFrame ? resolveFrameGameSec(this.lastFrame) : 0;
    const res = this.nearbyFood(pt, {
      maxDistanceM, frame: this.lastFrame, simMs: this.simMs, observedAt, canSee, domainId, floorId,
    });
    return res.entries.map(e => ({
      ...e.cue,
      observedAt: e.known.observedAt,
      expiresAt: e.known.expiresAt,
      ...(Number.isSafeInteger(this.lastSpatialRevision) ? { spatialRevision: this.lastSpatialRevision } : {}),
    }));
  }

  #readSpatialRevision(frame) {
    if (Number.isSafeInteger(frame?.spatialRevision)) return frame.spatialRevision;
    return readSpatialRevisionFrom(this.spatial);
  }

  #pressurePort() {
    const dormantFlag = typeof this.ports.seed?.dormant === 'boolean'
      ? this.ports.seed.dormant
      : (typeof this.game?.worldPorts?.seed?.dormant === 'boolean' ? this.game.worldPorts.seed.dormant : undefined);
    if (dormantFlag === false) return null;
    const port = hasOwn(this.ports, 'pressure')
      ? this.ports.pressure
      : (dormantFlag === true ? this.game?.worldPorts?.pressure : null);
    if (port && typeof port === 'object' && typeof port.read === 'function' && typeof port.commit === 'function') {
      return port;
    }
    return null;
  }

  #currentDay(frame, summary = null) {
    if (Number.isSafeInteger(frame?.date?.day) && frame.date.day >= 0) return cleanZero(frame.date.day);
    try {
      const calDay = this.game?.worldClock?.getCalendarDate?.()?.day;
      if (Number.isSafeInteger(calDay) && calDay >= 0) return cleanZero(calDay);
    } catch {
      // Ignore clock errors and fall back to summary.
    }
    if (Number.isSafeInteger(summary?.lastDay) && summary.lastDay >= 0) return cleanZero(summary.lastDay);
    return null;
  }

  #recordCampForageReceipt(entry, parsed) {
    if (!entry.campId || !this.#pressurePort()) return;
    const day = parsed.day !== undefined ? parsed.day : this.#currentDay(this.lastFrame);
    if (day === null) return;
    const receiptId = parsed.eventId ?? entry.commandId;
    let list = this.#campForageReceipts.get(entry.campId);
    if (!list) {
      list = [];
      this.#campForageReceipts.set(entry.campId, list);
    }
    if (list.some(r => r.receiptId === receiptId)) return;
    if (list.length >= MAX_CAMP_RECEIPTS) {
      this.#setPressureError(entry.campId, 'too_many_receipts');
      return;
    }
    list.push({
      receiptId,
      commandId: entry.commandId,
      ...(parsed.eventId !== undefined ? { eventId: parsed.eventId } : {}),
      day,
      amount: parsed.amount !== undefined ? parsed.amount : 1,
      ok: true,
      committed: true,
      outcome: 'granted',
      authority: this.#authority(this.lastFrame),
      replay: false,
      kind: 'forage_receipt',
      worldId: entry.worldId,
      campId: entry.campId,
      actorId: entry.actorId,
      siteKey: entry.siteKey,
    });
  }

  #collectCampReceipts(regionKey, campId) {
    const out = [];
    const seen = new Set();
    const local = this.#campForageReceipts.get(campId);
    if (local) {
      for (const r of local) {
        if (!seen.has(r.receiptId)) {
          seen.add(r.receiptId);
          out.push(r);
        }
      }
    }
    if (typeof this.ports.campReceipts === 'function') {
      try {
        const extra = this.ports.campReceipts(regionKey, campId);
        if (Array.isArray(extra)) {
          for (const r of extra) {
            if (!r || typeof r !== 'object') continue;
            const rid = r.receiptId ?? r.eventId ?? r.commandId;
            if (typeof rid === 'string' && seen.has(rid)) continue;
            if (typeof rid === 'string') seen.add(rid);
            out.push(r);
          }
        }
      } catch {
        this.#setPressureError(campId, 'camp_receipts_failed');
      }
    }
    return out;
  }

  #pruneCampReceipts(campId, committedDay, dayReceiptIds) {
    const local = this.#campForageReceipts.get(campId);
    if (!local || !local.length) return;
    const keptIds = new Set(Array.isArray(dayReceiptIds) ? dayReceiptIds : []);
    const remaining = local.filter(r => r.day > committedDay || (r.day === committedDay && !keptIds.has(r.receiptId)));
    if (remaining.length) this.#campForageReceipts.set(campId, remaining);
    else this.#campForageReceipts.delete(campId);
  }

  #setPressureError(campId, reason) {
    this.lastPressureError = reason;
    if (isTrimmedString(campId)) setBounded(this.pressureErrors, campId, reason, MAX_FORAGE_HISTORY);
  }

  #clearPressureError(campId) {
    if (isTrimmedString(campId)) this.pressureErrors.delete(campId);
    if (!this.pressureErrors.size) {
      this.lastPressureError = null;
    } else {
      let latest = null;
      for (const value of this.pressureErrors.values()) latest = value;
      this.lastPressureError = latest;
    }
  }

  #syncCampPressure(campId, mode, frame) {
    const pressure = this.#pressurePort();
    if (!pressure) return null;
    if (this.#authority(frame) === 'guest' || frame?.paused === true) return null;
    const summary = this.camps.campSummary(campId);
    if (!summary) return null;
    const day = this.#currentDay(frame, summary);
    if (day === null) {
      this.#setPressureError(campId, 'invalid_day');
      return null;
    }
    const worldId = isTrimmedString(frame?.worldId) ? frame.worldId : this.siteWorldId();
    const domainId = Number.isSafeInteger(frame?.domainId) ? cleanZero(frame.domainId)
      : (Number.isSafeInteger(this.ports.domainId) ? cleanZero(this.ports.domainId) : 0);
    const floorId = Number.isSafeInteger(frame?.floorId) ? cleanZero(frame.floorId)
      : (Number.isSafeInteger(this.ports.floorId) ? cleanZero(this.ports.floorId) : 0);
    const rk = regionSubjectKey({ worldId, domainId, floorId, regionId: summary.regionId }, worldId);
    if (!rk || rk.ok === false) {
      this.#setPressureError(campId, rk?.reason ?? 'invalid_region_key');
      return null;
    }
    const regionKey = rk.encoded;
    let previous;
    try {
      previous = pressure.read(regionKey, campId);
    } catch {
      this.#setPressureError(campId, 'pressure_read_failed');
      return null;
    }
    if (isThenable(previous)) {
      if (typeof previous.catch === 'function') previous.catch(() => {});
      this.#setPressureError(campId, 'async_pressure_port');
      return null;
    }
    if (previous === undefined) previous = null;
    if (previous !== null && typeof previous === 'object') {
      const okField = readOwnData(previous, 'ok');
      if (okField.ok && okField.value === false) {
        const reasonField = readOwnData(previous, 'reason');
        this.#setPressureError(
          campId,
          reasonField.ok && typeof reasonField.value === 'string' ? reasonField.value : 'pressure_read_failed',
        );
        return null;
      }
    }
    // On first fresh mount with no stored baseline, skip eager sparse writes and
    // record the live count so a later confirmed same-day loss is distinguishable.
    if (mode === 'mount' && previous === null) {
      this.#campPopulationBaseline.set(campId, {
        day,
        livingCount: summary.livingCount,
        eaterCount: summary.eaterCount,
      });
      return null;
    }
    const receipts = this.#collectCampReceipts(regionKey, campId);
    const proj = projectCampPressure(summary, {
      day,
      previous,
      worldId,
      regionKey,
      ...(receipts.length ? { receipts } : {}),
    });
    if (!proj || proj.ok === false) {
      this.#setPressureError(campId, proj?.reason ?? 'invalid_pressure_projection');
      return null;
    }
    const baseline = this.#campPopulationBaseline.get(campId);
    const popChangedSameDay = Boolean(
      mode === 'unmount' &&
      previous !== null &&
      proj.day === previous.day &&
      (summary.eaterCount !== previous.value.eaterCount || summary.livingCount !== previous.value.livingCount) &&
      baseline &&
      baseline.day <= proj.day &&
      baseline.livingCount === previous.value.livingCount &&
      baseline.eaterCount === previous.value.eaterCount,
    );
    if (proj.needsWrite) {
      let res;
      try {
        res = popChangedSameDay
          ? pressure.commit(regionKey, campId, proj.expectedDay, proj.next, { allowPopulationChange: true })
          : pressure.commit(regionKey, campId, proj.expectedDay, proj.next);
      } catch {
        this.#setPressureError(campId, 'pressure_commit_failed');
        return null;
      }
      if (isThenable(res)) {
        if (typeof res.catch === 'function') res.catch(() => {});
        this.#setPressureError(campId, 'async_pressure_port');
        return null;
      }
      if (!res || res.ok !== true) {
        this.#setPressureError(campId, typeof res?.reason === 'string' ? res.reason : 'pressure_commit_failed');
        return null;
      }
      this.#pruneCampReceipts(campId, proj.day, proj.value.dayReceiptIds);
    }
    this.#clearPressureError(campId);
    if (mode !== 'unmount') {
      if (proj.eaterCount > 0) this.camps.applyCampHunger(campId, proj.hunger);
      this.#campPopulationBaseline.set(campId, {
        day: proj.day,
        livingCount: summary.livingCount,
        eaterCount: summary.eaterCount,
      });
    }
    return proj;
  }

  #syncParleyOutcomes() {
    for (const campId of this.mounted) {
      const raw = this.camps.parleyOutcome(campId);
      if (!raw) {
        this.parleyOutcomes.delete(campId);
        this.#seenParley.delete(campId);
        continue;
      }
      const sig = JSON.stringify([
        raw.actorId, raw.outcome, raw.simMs, raw.paidGp, raw.choice ?? null, raw.consequence ?? null,
      ]);
      if (this.#seenParley.get(campId) === sig) continue;
      this.#seenParley.set(campId, sig);
      const entry = Object.freeze({ campId, ...raw });
      this.parleyOutcomes.set(campId, entry);
      if (this.offer) {
        const offerCamp = this.entities.get(this.offer.actorId)?.unit?.campId;
        if ((offerCamp === campId || this.offer.actorId === raw.actorId) && !this.camps.campSummary(campId)?.hasOffer) {
          this.offer = null;
        }
      }
      const peaceful = raw.outcome === 'truce' || raw.outcome === 'surrender';
      for (const e of this.entities.values()) {
        if (e.unit?.campId !== campId) continue;
        e.campParleyOutcome = entry;
        if (peaceful && !this.game?.combat?.inCombat && e.kind === 'enemy') {
          e.kind = 'camp_resident';
        }
      }
      if (typeof this.ports.onParleyOutcome === 'function') {
        try {
          this.ports.onParleyOutcome(entry);
        } catch {
          // Isolate listener errors from camp simulation state.
        }
      }
    }
  }

  parleyOutcome(campId) {
    if (this.disposed || !isTrimmedString(campId) || !this.mounted.has(campId)) return null;
    const raw = this.camps.parleyOutcome(campId);
    if (!raw) return null;
    const cached = this.parleyOutcomes.get(campId);
    if (cached && cached.actorId === raw.actorId && cached.outcome === raw.outcome &&
        cached.simMs === raw.simMs && cached.paidGp === raw.paidGp &&
        cached.choice === raw.choice && cached.consequence === raw.consequence) {
      return cached;
    }
    return Object.freeze({ campId, ...raw });
  }

  listActors(query) {
    if (this.disposed || this.hidden) return EMPTY_ACTORS;
    const streamDomain = Number.isSafeInteger(this.lastFrame?.domainId) ? cleanZero(this.lastFrame.domainId)
      : (Number.isSafeInteger(this.ports.domainId) ? cleanZero(this.ports.domainId) : 0);
    const streamFloor = Number.isSafeInteger(this.lastFrame?.floorId) ? cleanZero(this.lastFrame.floorId)
      : (Number.isSafeInteger(this.ports.floorId) ? cleanZero(this.ports.floorId) : 0);
    const q = readActorListQuery(query, streamDomain, streamFloor);
    if (!q || q.limit === 0) return EMPTY_ACTORS;
    const radiusSq = q.radius * q.radius;
    const rows = [];
    const seen = new Set();
    for (const [actorId, ent] of this.entities) {
      if (!ent || ent.removed === true || ent.visible === false || ent.mesh?.visible === false) continue;
      const unit = ent.unit;
      if (!unit || unit.alive === false || unit.hp <= 0) continue;
      const entDomain = Number.isSafeInteger(unit.domainId) ? cleanZero(unit.domainId)
        : (Number.isSafeInteger(ent.domainId) ? cleanZero(ent.domainId) : streamDomain);
      const entFloor = Number.isSafeInteger(unit.floorId) ? cleanZero(unit.floorId)
        : (Number.isSafeInteger(ent.floorId) ? cleanZero(ent.floorId) : streamFloor);
      if (entDomain !== q.domainId || entFloor !== q.floorId) continue;
      const pt = plainPoint(unit.position ?? ent.mesh?.position);
      if (!pt) continue;
      const dx = pt.x - q.cx;
      const dz = pt.z - q.cz;
      const d2 = dx * dx + dz * dz;
      if (d2 > radiusSq) continue;
      seen.add(actorId);
      rows.push({
        d2,
        key: actorId,
        entry: Object.freeze({
          key: actorId,
          position: Object.freeze({ x: cleanZero(pt.x), y: cleanZero(pt.y), z: cleanZero(pt.z) }),
          domainId: entDomain,
          floorId: entFloor,
        }),
      });
    }
    const wildDomain = Number.isSafeInteger(this.ports.domainId) ? cleanZero(this.ports.domainId) : 0;
    const wildFloor = Number.isSafeInteger(this.ports.floorId) ? cleanZero(this.ports.floorId) : 0;
    if (q.domainId === wildDomain && q.floorId === wildFloor && typeof this.population?.listActors === 'function') {
      const wildRows = this.population.listActors({
        center: { x: q.cx, y: q.cy, z: q.cz },
        domainId: wildDomain,
        floorId: wildFloor,
        limit: q.limit,
        maxDistanceM: q.radius,
      });
      for (let i = 0; i < wildRows.length; i += 1) {
        const entry = wildRows[i];
        if (seen.has(entry.key)) continue;
        seen.add(entry.key);
        const dx = entry.position.x - q.cx;
        const dz = entry.position.z - q.cz;
        rows.push({ d2: dx * dx + dz * dz, key: entry.key, entry });
      }
    }
    if (!rows.length) return EMPTY_ACTORS;
    rows.sort((a, b) => (a.d2 - b.d2) || compareCodePoint(a.key, b.key));
    const countOut = Math.min(rows.length, q.limit);
    const out = new Array(countOut);
    for (let i = 0; i < countOut; i += 1) out[i] = rows[i].entry;
    return Object.freeze(out);
  }

  #authority(frame) {
    if (frame?.authority === 'guest') return 'guest';
    const session = this.game.multiplayerRuntime?.session;
    if (session?.roomId) return session.role === 'host' ? 'host' : 'guest';
    if (frame?.authority === 'solo' || frame?.authority === 'host') return frame.authority;
    return 'solo';
  }

  #isActorLive(actorId, source) {
    if (this.disposed) return false;
    if (source === 'wild') return this.population.hasWildActor(actorId);
    if (source === 'camp') return this.entities.has(actorId) && this.camps.hasActor(actorId);
    return false;
  }

  #dropActorForage(actorId) {
    this.activeForageDecisions.delete(actorId);
    this.actorForageSeq.delete(actorId);
    if (this.forageQueue.length) {
      this.forageQueue = this.forageQueue.filter(item => item.request.actorId !== actorId);
    }
  }

  #clearForageState(clearHistory = false) {
    this.forageQueue = [];
    this.forageInFlight.clear();
    this.activeForageDecisions.clear();
    this.actorForageSeq.clear();
    this.population?.drainForageCandidates?.();
    this.camps?.drainForageCandidates?.();
    if (clearHistory) {
      this.forageSettled.clear();
      this.lastForageTick = null;
    }
  }

  #collectForageRequests(frame) {
    if (this.disposed) return;
    const authority = this.#authority(frame);
    if (authority === 'guest' || frame?.paused === true || !this.forageEnabled) {
      this.population.drainForageCandidates();
      this.camps.drainForageCandidates();
      this.forageQueue = [];
      return;
    }
    const tick = Number.isSafeInteger(frame?.tick) && frame.tick >= 0 ? frame.tick : null;
    if (!(frame?.dtMs > 0) || (this.lastForageTick !== null && tick !== null && tick <= this.lastForageTick)) {
      if (this.forageQueue.length) {
        this.forageQueue = this.forageQueue.filter(item => this.#isActorLive(item.request.actorId, item.meta.source));
      }
      return;
    }
    if (tick !== null) this.lastForageTick = tick;
    const wildBatch = this.population.drainForageCandidates();
    const campBatch = this.camps.drainForageCandidates();
    for (const actorId of wildBatch.cleared) this.activeForageDecisions.delete(actorId);
    for (const actorId of campBatch.cleared) this.activeForageDecisions.delete(actorId);
    const raw = [];
    for (const row of wildBatch.candidates) {
      if (this.#isActorLive(row.actorId, 'wild')) raw.push({ ...row, source: 'wild' });
    }
    for (const row of campBatch.candidates) {
      if (this.#isActorLive(row.actorId, 'camp')) raw.push({ ...row, source: 'camp' });
    }
    if (!raw.length) {
      this.forageQueue = [];
      return;
    }
    raw.sort((a, b) =>
      compareCodePoint(a.actorId, b.actorId) ||
      compareCodePoint(a.siteKey, b.siteKey) ||
      compareCodePoint(a.source, b.source)
    );
    const worldId = isTrimmedString(frame?.worldId) ? frame.worldId : this.siteWorldId();
    const gameSec = resolveFrameGameSec(frame);
    const safeTick = tick ?? 0;
    const domainId = Number.isSafeInteger(frame?.domainId) ? frame.domainId
      : (Number.isSafeInteger(this.ports.domainId) ? this.ports.domainId : undefined);
    const floorId = Number.isSafeInteger(frame?.floorId) ? frame.floorId
      : (Number.isSafeInteger(this.ports.floorId) ? this.ports.floorId : undefined);
    const reqFrame = {
      worldId,
      authority,
      tick: safeTick,
      gameSec,
      ...(Number.isFinite(frame?.simMs) && frame.simMs >= 0 ? { simMs: frame.simMs } : {}),
      ...(typeof frame?.paused === 'boolean' ? { paused: frame.paused } : {}),
      ...(domainId !== undefined ? { domainId } : {}),
      ...(floorId !== undefined ? { floorId } : {}),
    };
    const defaultSpeed = Number.isFinite(this.ports.forageSpeedMps) && this.ports.forageSpeedMps > 0
      ? this.ports.forageSpeedMps
      : DEFAULT_FORAGE_SPEED_MPS;
    const candidates = [];
    const metaByPair = new Map();
    const plannedSeq = new Map();
    for (const row of raw) {
      let authorized = row.authorized;
      if (authorized !== false && typeof this.ports.canForage === 'function') {
        try { authorized = this.ports.canForage(row.actorId, row.siteKey, reqFrame) === true; }
        catch { authorized = false; }
      }
      if (authorized === false) this.activeForageDecisions.delete(row.actorId);
      const speed = Number.isFinite(row.moveSpeedMeters) && row.moveSpeedMeters > 0
        ? row.moveSpeedMeters
        : defaultSpeed;
      const dist = Number.isFinite(row.distanceM) && row.distanceM > 0 ? row.distanceM : 0;
      const arrivalAt = gameSec + (dist > 0 ? dist / speed : 0);
      const prev = this.activeForageDecisions.get(row.actorId);
      const reuse = prev && prev.siteKey === row.siteKey && !this.forageSettled.has(prev.commandId);
      let decisionId = reuse ? prev.decisionId : undefined;
      let createdTick = reuse ? prev.createdTick : safeTick;
      let nextSeq;
      if (!reuse && authorized !== false && row.accessible !== false && row.reachable !== false) {
        const baseSeq = plannedSeq.get(row.actorId) ?? this.actorForageSeq.get(row.actorId) ?? 0;
        nextSeq = baseSeq + 1;
        plannedSeq.set(row.actorId, nextSeq);
        decisionId = 'forage:' + JSON.stringify([row.actorId, safeTick, nextSeq]);
      }
      const pairKey = JSON.stringify([row.actorId, row.siteKey]);
      if (!metaByPair.has(pairKey)) {
        metaByPair.set(pairKey, { source: row.source, decisionId, createdTick, nextSeq, worldId });
      }
      candidates.push({
        actorId: row.actorId,
        siteKey: row.siteKey,
        observedAt: row.observedAt,
        arrivalAt,
        ...(row.expiresAt !== undefined ? { expiresAt: row.expiresAt } : {}),
        ...(decisionId !== undefined ? { decisionId } : {}),
        ...(reuse && prev.commandId ? { commandId: prev.commandId } : {}),
        ...(row.verb !== undefined ? { verb: row.verb } : {}),
        ...(row.siteDomainId !== undefined ? { siteDomainId: row.siteDomainId } : {}),
        ...(row.siteFloorId !== undefined ? { siteFloorId: row.siteFloorId } : {}),
        ...(row.actorDomainId !== undefined ? { actorDomainId: row.actorDomainId } : {}),
        ...(row.actorFloorId !== undefined ? { actorFloorId: row.actorFloorId } : {}),
        ...(row.accessible !== undefined ? { accessible: row.accessible } : {}),
        ...(authorized !== undefined ? { authorized } : {}),
        ...(row.reachable !== undefined ? { reachable: row.reachable } : {}),
        ...(row.available !== undefined ? { available: row.available } : {}),
        ...(row.bound !== undefined ? { bound: row.bound } : {}),
        visible: true,
        alive: true,
        loaded: true,
        mounted: true,
      });
    }
    const built = forageRequests({
      frame: reqFrame,
      candidates,
      ...(this.ports.forageLimit !== undefined ? { limit: this.ports.forageLimit } : {}),
    });
    if (!Array.isArray(built)) {
      this.forageQueue = [];
      return;
    }
    const nextQueue = [];
    for (const req of built) {
      const meta = metaByPair.get(JSON.stringify([req.actorId, req.siteKey]));
      if (!meta) continue;
      if (meta.nextSeq !== undefined) this.actorForageSeq.set(req.actorId, meta.nextSeq);
      this.activeForageDecisions.set(req.actorId, {
        siteKey: req.siteKey,
        decisionId: meta.decisionId,
        commandId: req.commandId,
        createdTick: meta.createdTick,
      });
      nextQueue.push({ request: req, meta });
    }
    this.forageQueue = nextQueue;
  }

  drainForageRequests() {
    if (this.disposed || !this.forageEnabled || !this.forageQueue.length) {
      this.forageQueue = [];
      return Object.freeze([]);
    }
    if (this.#authority(this.lastFrame) === 'guest') {
      this.forageQueue = [];
      return Object.freeze([]);
    }
    const queued = this.forageQueue;
    this.forageQueue = [];
    const out = [];
    for (const { request, meta } of queued) {
      if (!this.#isActorLive(request.actorId, meta.source)) {
        this.activeForageDecisions.delete(request.actorId);
        this.actorForageSeq.delete(request.actorId);
        continue;
      }
      setBounded(this.forageInFlight, request.commandId, {
        actorId: request.actorId,
        siteKey: request.siteKey,
        source: meta.source,
        campId: meta.source === 'camp' ? (this.entities.get(request.actorId)?.unit?.campId ?? null) : null,
        decisionId: meta.decisionId,
        commandId: request.commandId,
        worldId: meta.worldId,
      }, MAX_FORAGE_HISTORY);
      out.push(request);
    }
    return Object.freeze(out);
  }

  reportForageResult(commandId, result) {
    if (this.disposed) return Object.freeze({ ok: false, reason: 'disposed' });
    if (this.#authority(this.lastFrame) === 'guest') {
      return Object.freeze({ ok: false, reason: 'guest_authority' });
    }
    if (!isTrimmedString(commandId)) return Object.freeze({ ok: false, reason: 'invalid_command_id' });
    const parsed = readForageResult(result);
    if (!parsed) return Object.freeze({ ok: false, reason: 'invalid_result' });
    const entry = this.forageInFlight.get(commandId);
    if (!entry) {
      if (this.forageSettled.has(commandId)) {
        return Object.freeze({ ok: true, applied: false, replay: true });
      }
      return Object.freeze({ ok: false, reason: 'unknown_command' });
    }
    if (parsed.commandId !== undefined && parsed.commandId !== commandId) {
      return Object.freeze({ ok: false, reason: 'command_mismatch' });
    }
    if (parsed.actorId !== undefined && parsed.actorId !== entry.actorId) {
      return Object.freeze({ ok: false, reason: 'actor_mismatch' });
    }
    if (parsed.siteKey !== undefined && parsed.siteKey !== entry.siteKey) {
      return Object.freeze({ ok: false, reason: 'site_mismatch' });
    }
    if (parsed.worldId !== undefined && parsed.worldId !== entry.worldId) {
      return Object.freeze({ ok: false, reason: 'cross_world_identity' });
    }
    const isLive = this.#isActorLive(entry.actorId, entry.source);
    this.forageInFlight.delete(commandId);
    const active = this.activeForageDecisions.get(entry.actorId);
    if (!isLive) {
      if (active?.commandId === commandId) this.activeForageDecisions.delete(entry.actorId);
      return Object.freeze({ ok: false, reason: 'actor_unloaded' });
    }
    const deliver = () => {
      const gameSec = parsed.gameSec ?? (this.lastFrame ? resolveFrameGameSec(this.lastFrame) : 0);
      let ttlSec = parsed.ttlSec;
      if (ttlSec === undefined && parsed.readyAtMs !== undefined && Number.isFinite(this.simMs) &&
          parsed.readyAtMs > this.simMs) {
        ttlSec = (parsed.readyAtMs - this.simMs) / 1000;
      }
      const winnerId = parsed.winnerId ?? parsed.holderId ?? parsed.ownerId;
      const feedback = {
        actorId: entry.actorId,
        siteKey: entry.siteKey,
        commandId: entry.commandId,
        worldId: entry.worldId,
        ok: parsed.ok,
        gameSec,
        ...(parsed.reason !== undefined ? { reason: parsed.reason } : {}),
        ...(winnerId !== undefined ? { winnerId } : {}),
        ...(parsed.loserIds !== undefined ? { loserIds: parsed.loserIds } : {}),
        ...(parsed.witnessIds !== undefined ? { witnessIds: parsed.witnessIds } : {}),
        ...(parsed.eventId !== undefined ? { eventId: parsed.eventId } : {}),
        ...(parsed.remaining !== undefined ? { remaining: parsed.remaining } : {}),
        ...(ttlSec !== undefined ? { ttlSec } : {}),
      };
      if (entry.source === 'wild') this.population.applyForageFeedback(feedback);
      else if (entry.source === 'camp') this.camps.applyForageFeedback(feedback);
    };
    if (parsed.ok) {
      if (active?.commandId === commandId) this.activeForageDecisions.delete(entry.actorId);
      rememberBounded(this.forageSettled, commandId, MAX_FORAGE_HISTORY);
      if (parsed.replay === true || parsed.idempotentReplay === true) {
        return Object.freeze({ ok: true, applied: false, replay: true });
      }
      if (entry.source === 'camp') this.#recordCampForageReceipt(entry, parsed);
      deliver();
      return Object.freeze({ ok: true, applied: true, replay: false, outcome: 'granted' });
    }
    const retryable = parsed.retryable !== undefined
      ? parsed.retryable
      : (parsed.reason !== undefined && RETRYABLE_FORAGE_REASONS.has(parsed.reason));
    if (retryable) {
      return Object.freeze({ ok: true, applied: true, replay: false, outcome: 'retry' });
    }
    if (active?.commandId === commandId) this.activeForageDecisions.delete(entry.actorId);
    rememberBounded(this.forageSettled, commandId, MAX_FORAGE_HISTORY);
    deliver();
    const outcome = parsed.reason !== undefined && DENIED_FORAGE_REASONS.has(parsed.reason) ? 'denied' : 'rejected';
    return Object.freeze({ ok: true, applied: true, replay: false, outcome });
  }

  campsites(family,s) {
    const spec=this.species[family];
    const kinds=new Set(Object.values(spec?.phaseSlots ?? {}).map(([,primary,fallback])=>
      ['spring','shallows'].includes(primary)?fallback:primary));
    const missing=[...kinds].filter(k=>!s.anchors.some(a=>a.kind===k)).sort();
    return missing.map((kind,i)=>{
      const angle=(i+0.5)*2*Math.PI/missing.length;
      return {kind,id:s.campId+':'+kind,slots:s.capacity,roofed:['den','alcove'].includes(kind),
        pos:{x:s.center.x+5*Math.cos(angle),z:s.center.z+5*Math.sin(angle)}};
    });
  }

  spawn(a) {
    const g=this.game, look=a.appearance, species=look.speciesId;
    const unit = this.ports.makeMonster?.(a) ?? createCharacter({id:a.actorId,name:names[species] ?? worldRegistry.get(species)?.nameZh ?? species,
      classId:({HEALER:'cleric',CC:'wizard'})[a.role] ?? 'fighter',level:1+look.tier,
      faction:'hostile',position:{...a.pos}});
    Object.assign(unit,{id:a.actorId,monsterSpeciesId:species,role:a.role,campId:a.campId,parts:a.parts,brokenParts:a.brokenParts,
      availableActions:a.availableActions,equippedIds:a.equippedIds,monsterAppearance:look});
    g._primeUnitV10CombatStats?.(unit);
    unit.hp = Math.max(1,Math.round(unit.maxHp*a.hpRatio));
    const ent = g._spawnUnitEntity(unit,{kind:'camp_resident',archetype:skins[species] ?? species});
    const catalog=g.worldDirector?.packWorldHydrator;
    const deferred=catalog?.loadFamilyEntries && !this.ports.buildMonster &&
      !this.ports.resolveFamily && !this.ports.familyEntries && families.profiles[species];
    if (deferred) {
      this.awaitingVisual.add(a.actorId);
      this.requestModels(catalog,a.actorId);
    }
    const visual = this.ports.buildMonster?.(look) ?? (deferred?null:this.population.visual(look,1)) ??
      (species==='mire_slime'?buildSlimeExemplar({
      lodLevel:1,channels:g.worldDirector?.packWorldHydrator?.assetRuntime?.materials,
      phase:this.roll(a.actorId+'/phase')*Math.PI*2,
      gelColor:{frost:0x80bdea,volcanic:0xcb614a,swamp:0x77ae58,coastal:0x4daac6}[look.biomeId],
    }):null);
    if (visual) this.attachVisual(ent,visual);
    ent.campDuty = null;
    ent.campActivity = null;
    ent.campFallbackReason = null;
    ent.campParleyOutcome = this.parleyOutcomes.get(a.campId) ?? null;
    this.entities.set(a.actorId,ent);
    this.dirty=true;
  }

  requestModels(catalog,actorId) {
    if (this.modelSource===catalog && this.loadingModels) return;
    this.modelSource=catalog;
    this.modelsReady=false;
    const pending=catalog.loadFamilyEntries().then(entries=>{
      if (this.disposed || this.loadingModels!==pending) return;
      if (catalog!==this.game.worldDirector?.packWorldHydrator || !entries.length) {
        this.loadingModels=null;
        return;
      }
      this.population.installVisuals(entries,this.ports.familyChannels??catalog.assetRuntime?.materials);
      this.modelsReady=true;
    }).catch(error=>{
      if (this.disposed || this.loadingModels!==pending) return;
      this.loadingModels=null;
      this.ports.onFamilyGap?.(actorId,error.message);
    });
    this.loadingModels=pending;
  }

  attachVisual(ent,visual) {
    const g=this.game;
    ent.campVisual?.dispose();
    ent.campVisual?.group.removeFromParent();
    ent.motionTerrain=null;
    for (const child of ent.mesh.children) if (child!==ent.ringMesh) child.visible=false;
    ent.mesh.add(visual.group);
    visual.group.traverse(n=>{n.userData.entity=ent;});
    ent.campVisual = visual;
    if (visual.motionFit) ent.motionTerrain=motionTerrain(visual.group,(x,z)=>{
      if (g.worldDirector?.getWalkableY) return g.worldDirector.getWalkableY(x,z);
      const plane=this.graph?.sampleMacro?.(x,z);
      return plane?.walkableY??plane?.height;
    });
  }

  remove(id) {
    const ent=this.entities.get(id), g=this.game;
    if (!ent) return;
    ent.campVisual?.dispose();
    ent.mesh.removeFromParent();
    ent.ringMesh?.geometry.dispose();
    ent.ringMesh?.material.dispose();
    const index=g.worldEntities.indexOf(ent);
    if (index>=0) g.worldEntities.splice(index,1);
    if (g.hoveredEntity===ent) g.hoveredEntity=null;
    this.entities.delete(id);
    this.awaitingVisual.delete(id);
    this.goals.delete(id);
    this.#dropActorForage(id);
    this.dirty=true;
  }

  refresh() {
    if (this.dirty) this.game._rebuildInteractableCache?.();
    this.dirty=false;
  }

  engage(unit,from) {
    if (!this.entities.has(unit.id) || !this.allowed(unit.position,from)) return false;
    for (const e of this.entities.values()) if (e.unit.campId===unit.campId) e.kind='enemy';
    this.offer=null;
    this.game._beginCombatEncounterWithNearby(unit.position,28);
    return this.game.combat.inCombat;
  }

  allowed(from,to) {
    return !this.topology || canPursue(this.topology,from,to);
  }

  hide() {
    this.hidden=true;
    this.offer=null;
    this.clearSites();
    for (const id of [...this.entities.keys()]) this.remove(id);
    this.#clearForageState();
    this.refresh();
  }

  step(frame,players,underground) {
    this.simMs=frame.simMs;
    this.lastFrame=frame;
    this.players=players;
    const g=this.game, pos=players[0].pos;
    if (underground) return this.hide();
    this.hidden=false;
    this.stream(pos,frame);
    const spatialRevision=this.#readSpatialRevision(frame);
    this.lastSpatialRevision=spatialRevision;
    const stepFrame = {
      ...frame,
      highTide: this.highTide,
      ...(Number.isSafeInteger(this.ports.domainId) && frame.domainId === undefined ? { domainId: this.ports.domainId } : {}),
      ...(Number.isSafeInteger(this.ports.floorId) && frame.floorId === undefined ? { floorId: this.ports.floorId } : {}),
      ...(spatialRevision !== undefined ? { spatialRevision } : {}),
    };
    this.population.step(stepFrame,players);
    const visible = new Set();
    for (const a of this.camps.actors(pos,125)) {
      visible.add(a.actorId);
      const existing=this.entities.get(a.actorId);
      if (existing && existing.unit.monsterAppearance.appearanceHash!==a.appearance.appearanceHash)
        this.remove(a.actorId);
      if (!this.entities.has(a.actorId)) this.spawn(a);
    }
    for (const id of [...this.entities.keys()]) if (!visible.has(id)) this.remove(id);
    this.refresh();
    if (!this.mounted.size) { this.offer=null; this.#collectForageRequests(frame); return; }
    const {decisions}=this.camps.step(stepFrame,players);
    this.population.noteAttention(stepFrame,decisions);
    const signalling=new Set(decisions.filter(d=>d.kind==='signal').map(d=>this.entities.get(d.actorId)?.unit.campId));
    if (!this.entities.has(this.offer?.actorId) || this.offer.expiresAtMs<=frame.simMs) this.offer=null;
    for (const d of decisions) {
      const e=this.entities.get(d.actorId);
      if (!e) continue;
      const goal={
        ...d,
        ...(d.destination ? { destination: { ...d.destination } } : {}),
        ...(spatialRevision !== undefined ? { spatialRevision } : {}),
      };
      if (goal.destination && !this.allowed(e.unit.position,goal.destination)) {
        goal.destination=null;
        if (goal.kind==='move') goal.kind='idle';
        if (!goal.fallbackReason) goal.fallbackReason='blocked_boundary';
      }
      this.goals.set(d.actorId,goal);
      e.campDuty=goal.duty ?? null;
      e.campActivity=goal.activity ?? null;
      e.campFallbackReason=goal.fallbackReason ?? null;
      if (goal.dialogue) this.offer=goal.dialogue;
      if (goal.engaged && !signalling.has(e.unit.campId) && distance(e.unit.position,pos)<22 &&
          !g.combat.inCombat && this.engage(e.unit,pos)) break;
    }
    this.#syncParleyOutcomes();
    if (this.offer && this.lastOffer!==this.offer.expiresAtMs) {
      this.lastOffer=this.offer.expiresAtMs;
      g.hud?.showRegionBanner(this.offer.lineZh,(this.offer.tellZh ?? '')+' [Shift+U] 交涉');
    }
    this.#collectForageRequests(frame);
  }

  animate(dt,time,timelines) {
    // Attach at most one visible family per frame. Never capture an actor in
    // a loader callback: the camp can unload or change its roster in flight.
    // Keep prototype-callable on lightweight mocks (no private field access).
    let canBuild=this.modelsReady && this.awaitingVisual.size>0 &&
      this.modelSource===this.game.worldDirector?.packWorldHydrator;
    const liveRev=this.spatial ? readSpatialRevisionFrom(this.spatial) : undefined;
    for (const [id,e] of this.entities) {
      const d=this.goals.get(id), p=e.unit.position;
      if (canBuild && this.awaitingVisual.has(id) && distance(p,this.game.party[0].position)<95) {
        this.awaitingVisual.delete(id);
        const visual=this.population.visual(e.unit.monsterAppearance,1);
        if (visual) this.attachVisual(e,visual);
        canBuild=false;
      }
      let dest=!this.game.combat.inCombat && d?.destination;
      if (dest && liveRev !== undefined && Number.isSafeInteger(d?.spatialRevision) && d.spatialRevision !== liveRev) {
        dest=null;
        d.destination=null;
        if (d.kind==='move') d.kind='idle';
        d.fallbackReason='stale_revision';
        e.campFallbackReason='stale_revision';
      }
      const active=timelines?.find(t=>t.actorId===id);
      const moving=Boolean(dest && distance(p,dest)>0.35);
      const startX=p.x,startZ=p.z;
      let moved=false;
      if (moving) {
        const k=Math.min(1,dt*1.55/distance(p,dest));
        e.mesh.rotation.y=Math.atan2(dest.x-p.x,dest.z-p.z);
        if (this.graph?.sampleMacro) {
          const q={x:p.x+(dest.x-p.x)*k,z:p.z+(dest.z-p.z)*k};
          const site=terrainAt(this.graph,q);
          if (site.walkable && site.slope<0.4) {
            Object.assign(p,q,{y:site.heightM});
            e.mesh.position.copy(p);
            moved=true;
          }
        }
      }
      if (moved) this.camps.updatePose(id,p,e.mesh.rotation.y);
      const moveClip=d?.clip && LOCOMOTION_CLIPS.has(d.clip) ? d.clip : 'walk';
      const hasExplicitClip=Boolean(d && hasOwn(d,'clip'));
      const desiredClip=e.unit.hp<=0 ? 'death'
        : active?.clip ?? (moving ? moveClip : (hasExplicitClip ? d.clip : 'idle'));
      const h=e.campVisual;
      if (h) {
        const avail=Array.isArray(h.availableActions) ? h.availableActions : [];
        const chosenClip=desiredClip && avail.includes(desiredClip) ? desiredClip
          : (moving && avail.includes('walk') ? 'walk' : (avail.includes('idle') ? 'idle' : null));
        e.animState=desiredClip==='death' ? 'dead' : (chosenClip ?? 'idle');
        if (chosenClip===null) {
          e.campFallbackReason=d?.fallbackReason ?? 'no_registered_clip';
        } else if (desiredClip && chosenClip!==desiredClip) {
          e.campFallbackReason=d?.fallbackReason ?? 'missing_visual_clip';
        } else {
          e.campFallbackReason=d?.fallbackReason ?? null;
        }
        if (chosenClip!==null) {
          const params=active ? {
            actionElapsed:active.elapsedMs/1000,skillId:active.skillId,
            timeline:{startMs:active.startMs,activeAtMs:active.activeAtMs,recoverAtMs:active.recoverAtMs,
              endMs:active.endMs,elapsedMs:active.elapsedMs},
          } : {
            activity:d?.activity,
            ...(d?.duty ? { duty: d.duty } : {}),
            ...(e.campFallbackReason ? { fallbackReason: e.campFallbackReason } : {}),
          };
          if (e.motionTerrain) {
            e.motionTerrain(params);
            if (moved && dt>0) params.speedMps=Math.hypot(p.x-startX,p.z-startZ)/dt;
            if (chosenClip==='graze') params.forageTarget=this.ports?.forageTarget?.(id,d);
            params.distance=distance(p,this.game.party[0].position);
          }
          h.animate(time,chosenClip,params);
        }
      } else {
        e.animState=desiredClip==='death' ? 'dead' : (desiredClip ?? 'idle');
      }
    }
  }

  serialize() { return {population:this.population.serialize(),active:this.camps.serialize(),dormant:[...this.dormant]}; }

  restore(save) {
    if (save.population) this.population.restore(save.population);
    this.camps.restore(save.active);
    this.mounted=new Set(save.active.data.camps.map(c=>c.spawn.campId));
    this.dormant=new Map(save.dormant);
    this.goals.clear();
    this.offer=null;
    this.hidden=false;
    this.lastPressureError=null;
    this.pressureErrors.clear();
    this.parleyOutcomes.clear();
    this.#seenParley.clear();
    this.#campForageReceipts.clear();
    this.#campPopulationBaseline.clear();
    const fallbackDay = this.#currentDay(this.lastFrame) ?? 0;
    for (const campId of this.mounted) {
      const summary = this.camps.campSummary(campId);
      if (summary) {
        this.#campPopulationBaseline.set(campId, {
          day: Number.isSafeInteger(summary.lastDay) ? summary.lastDay : fallbackDay,
          livingCount: summary.livingCount,
          eaterCount: summary.eaterCount,
        });
      }
      const raw = this.camps.parleyOutcome(campId);
      if (raw) {
        this.#seenParley.set(campId, JSON.stringify([
          raw.actorId, raw.outcome, raw.simMs, raw.paidGp, raw.choice ?? null, raw.consequence ?? null,
        ]));
        this.parleyOutcomes.set(campId, Object.freeze({ campId, ...raw }));
      }
    }
    this.#clearForageState(true);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed=true;
    this.lastFrame=null;
    this.lastSpatialRevision=undefined;
    this.lastPressureError=null;
    this.pressureErrors.clear();
    this.parleyOutcomes.clear();
    this.#seenParley.clear();
    this.#campForageReceipts.clear();
    this.#campPopulationBaseline.clear();
    this.hide();
    this.#clearForageState(true);
    this.population.dispose();
    this.camps.dispose();
  }
}
