import { SpatialDomainId } from '../physics/SurfaceTypes.js';
import { createSpatialEvidence } from './SpatialEvidence.js';

const EVIDENCE_BY_WORLD = new WeakMap();
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const isFiniteNum = value => typeof value === 'number' && Number.isFinite(value);
const isSafeInt = value => typeof value === 'number' && Number.isSafeInteger(value);

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function readSafePoint(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const x = raw.x;
  const y = raw.y === undefined ? 0 : raw.y;
  const z = raw.z;
  if (!isFiniteNum(x) || !isFiniteNum(y) || !isFiniteNum(z)) return null;
  return {
    x: x === 0 ? 0 : x,
    y: y === 0 ? 0 : y,
    z: z === 0 ? 0 : z,
    domainId: isSafeInt(raw.domainId) ? raw.domainId : undefined,
    floorId: isSafeInt(raw.floorId) ? raw.floorId : undefined,
  };
}

function readPlainResult(res) {
  if (!isPlainObject(res)) return null;
  const keys = Reflect.ownKeys(res);
  const out = {};
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return null;
    const desc = Object.getOwnPropertyDescriptor(res, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
}

function evidenceForSpatialWorld(game) {
  const sw = game.spatialWorld;
  if (!sw || sw._disposed) return null;
  const dirEv = game.worldDirector?.spatialEvidence;
  if (dirEv && typeof dirEv.check === 'function' && dirEv.getSpatialWorld?.() === sw) {
    return dirEv;
  }
  let cached = EVIDENCE_BY_WORLD.get(sw);
  if (!cached) {
    cached = createSpatialEvidence({ spatialWorld: sw });
    EVIDENCE_BY_WORLD.set(sw, cached);
  }
  return cached;
}

function readProbeRevision(probe, explicitRevision) {
  if (explicitRevision !== undefined) {
    return isSafeInt(explicitRevision) ? explicitRevision : null;
  }
  if (!probe || typeof probe !== 'object') return undefined;
  if (isSafeInt(probe.revision)) return probe.revision;
  if (typeof probe.getRevision === 'function') {
    try {
      const rev = probe.getRevision();
      return isSafeInt(rev) ? rev : null;
    } catch {
      return null;
    }
  }
  return undefined;
}

function evalSpatialProbe(probe, query, expectedRevision) {
  if (!probe || typeof probe.check !== 'function') return false;
  let res;
  try {
    res = probe.check(query);
  } catch {
    return false;
  }
  if (res === true) return true;
  if (res === false || res === null || res === undefined) return false;
  const plain = readPlainResult(res);
  if (!plain) return false;
  if (expectedRevision !== undefined && plain.revision !== undefined && plain.revision !== expectedRevision) {
    return false;
  }
  return plain.ok === true && plain.visible === true;
}

// Anchor points are on the floor. Test chest-to-chest so the ground itself
// cannot occlude every query. Authoritative spatial evidence takes precedence;
// strict mode fails closed on missing evidence, while legacy presentation keeps
// its independent terrain fallback when no spatial probe is installed.
export function worldSight(game, from, to, override = undefined, options = undefined) {
  if (!game || typeof game !== 'object') return false;
  const aRaw = readSafePoint(from);
  const bRaw = readSafePoint(to);
  if (!aRaw || !bRaw) return false;

  let opts = options;
  let overrideFn = override;
  let hasExplicitOverrideFn = typeof override === 'function';
  if (opts === undefined && isPlainObject(override)) {
    opts = override;
    overrideFn = undefined;
    hasExplicitOverrideFn = false;
  }
  const strict = opts?.strict === true;
  if (overrideFn === undefined) overrideFn = game.worldPorts?.visible;

  const optDomain = isSafeInt(opts?.domainId) ? opts.domainId : undefined;
  const fromDomain = isSafeInt(opts?.fromDomainId) ? opts.fromDomainId : (optDomain ?? aRaw.domainId);
  const toDomain = isSafeInt(opts?.toDomainId) ? opts.toDomainId : (optDomain ?? bRaw.domainId);
  if (fromDomain !== undefined && toDomain !== undefined && fromDomain !== toDomain) return false;

  const optFloor = isSafeInt(opts?.floorId) ? opts.floorId : undefined;
  const fromFloor = isSafeInt(opts?.fromFloorId) ? opts.fromFloorId : (optFloor ?? aRaw.floorId);
  const toFloor = isSafeInt(opts?.toFloorId) ? opts.toFloorId : (optFloor ?? bRaw.floorId);
  if (fromFloor !== undefined && toFloor !== undefined && fromFloor !== toFloor) return false;

  const domainId = fromDomain ?? toDomain;
  const floorId = fromFloor ?? toFloor;

  if (!strict && hasExplicitOverrideFn) {
    const visible = overrideFn(from, to, domainId);
    if (typeof visible === 'boolean') return visible;
  }

  const hasPortSpatial = hasOwn(game.worldPorts ?? {}, 'spatial') && game.worldPorts.spatial !== undefined;
  const spatial = opts?.spatial !== undefined ? opts.spatial : (hasPortSpatial ? game.worldPorts.spatial : undefined);
  if (spatial !== undefined) {
    const revision = readProbeRevision(spatial, opts?.revision);
    if (revision === null) return false;
    return evalSpatialProbe(spatial, {
      from: { x: aRaw.x, y: aRaw.y, z: aRaw.z },
      to: { x: bRaw.x, y: bRaw.y, z: bRaw.z },
      ...(domainId !== undefined ? { domainId } : null),
      ...(floorId !== undefined ? { floorId } : null),
      ...(revision !== undefined ? { revision } : null),
    }, revision);
  }

  if (strict) {
    const evidence = evidenceForSpatialWorld(game);
    if (!evidence) return false;
    const revision = readProbeRevision(evidence, opts?.revision);
    if (revision === null) return false;
    return evalSpatialProbe(evidence, {
      from: { x: aRaw.x, y: aRaw.y, z: aRaw.z },
      to: { x: bRaw.x, y: bRaw.y, z: bRaw.z },
      ...(domainId !== undefined ? { domainId } : null),
      ...(floorId !== undefined ? { floorId } : null),
      ...(revision !== undefined ? { revision } : null),
    }, revision);
  }

  if (typeof overrideFn === 'function') {
    const visible = overrideFn(from, to, domainId);
    if (typeof visible === 'boolean') return visible;
  }

  const a = { x: aRaw.x, y: aRaw.y + 1.25, z: aRaw.z };
  const b = { x: bRaw.x, y: bRaw.y + 1.25, z: bRaw.z };
  if (game.spatialWorld && !game.spatialWorld._disposed && typeof game.spatialWorld.hasLineOfSight === 'function') {
    return game.spatialWorld.hasLineOfSight(a, b, { domainId: domainId ?? SpatialDomainId.OVERWORLD });
  }
  const graph = game.worldDirector?.macroGraph ?? game.macroGraph;
  if (!graph?.sampleMacro) return true;
  for (let i = 1; i < 8; i += 1) {
    const t = i / 8;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    const ground = game.worldDirector?.sampleWorldTerrainAt?.(x, z) ?? graph.sampleMacro(x, z);
    if (ground.height > a.y + (b.y - a.y) * t) return false;
  }
  return true;
}
