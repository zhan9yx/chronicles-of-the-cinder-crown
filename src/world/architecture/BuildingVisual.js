import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { createRegionRngStreams } from '../generation/WorldRngStreams.js';
import { compileRoomKit } from './RoomKit.js';
import { evaluateFixtureBindings, resolveLayout } from './LayoutVariant.js';
import { buildingGrid, surveyBuilding } from './BuildingSurvey.js';

const ACCESSOR = Symbol('building_visual_accessor');
const AsyncFunction = Object.getPrototypeOf(async function noop() {}).constructor;
const PROBE_IDS = new WeakMap();
let nextProbeId = 1;

const compareStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function readOwnData(obj, name) {
  if (!obj || typeof obj !== 'object') return undefined;
  const d = Object.getOwnPropertyDescriptor(obj, name);
  if (!d) return undefined;
  if (!Object.prototype.hasOwnProperty.call(d, 'value')) return ACCESSOR;
  return d.enumerable ? d.value : undefined;
}

function isSyncFunction(value) {
  return typeof value === 'function' && value.constructor !== AsyncFunction && !(value instanceof AsyncFunction);
}

function probeToken(value) {
  if (value === undefined) return 'undef';
  if (value === null) return 'null';
  if (typeof value === 'function' || typeof value === 'object') {
    let id = PROBE_IDS.get(value);
    if (!id) {
      id = nextProbeId;
      nextProbeId += 1;
      PROBE_IDS.set(value, id);
    }
    return `${typeof value}:${id}`;
  }
  return `${typeof value}:${String(value)}`;
}

function safeStableStringify(value, seen = new Map()) {
  if (value === ACCESSOR) return '{"$accessor":true}';
  if (value === null) return 'null';
  const type = typeof value;
  if (type === 'undefined') return '"$undef"';
  if (type === 'boolean' || type === 'string') return JSON.stringify(value);
  if (type === 'number') {
    if (!Number.isFinite(value)) return JSON.stringify(`$num:${String(value)}`);
    return Object.is(value, -0) ? '0' : JSON.stringify(value);
  }
  if (type === 'bigint') return JSON.stringify(`$bigint:${value.toString()}`);
  if (type === 'function' || type === 'symbol') return JSON.stringify(`$fn:${probeToken(value)}`);
  if (seen.has(value)) return JSON.stringify(`$ref:${seen.get(value)}`);
  seen.set(value, seen.size);
  if (Array.isArray(value)) {
    const items = [];
    for (let i = 0; i < value.length; i += 1) {
      const d = Object.getOwnPropertyDescriptor(value, i);
      if (!d) items.push('"$hole"');
      else if (!Object.prototype.hasOwnProperty.call(d, 'value')) items.push('{"$accessor":true}');
      else items.push(safeStableStringify(d.value, seen));
    }
    return `[${items.join(',')}]`;
  }
  if (ArrayBuffer.isView(value)) {
    return JSON.stringify(`$view:${value.constructor?.name ?? 'typed'}:${value.byteLength}`);
  }
  const keys = Object.keys(value).sort(compareStr);
  const parts = [];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    const d = Object.getOwnPropertyDescriptor(value, k);
    if (!d || !d.enumerable) continue;
    const encoded = Object.prototype.hasOwnProperty.call(d, 'value')
      ? safeStableStringify(d.value, seen)
      : '{"$accessor":true}';
    parts.push(`${JSON.stringify(k)}:${encoded}`);
  }
  return `{${parts.join(',')}}`;
}

function hasNonEmptyArray(value) {
  return Array.isArray(value) && value.length > 0;
}

function hasFixtureDeclaration(entry, handle, layout) {
  if (!entry || typeof entry !== 'object') return false;
  for (const src of [entry, handle]) {
    if (!src || typeof src !== 'object') continue;
    const fm = readOwnData(src, 'furnishingMeta');
    if (fm && fm !== ACCESSOR && typeof fm === 'object') {
      const arts = readOwnData(fm, 'articulations');
      if (arts === ACCESSOR || hasNonEmptyArray(arts) || (arts !== undefined && arts !== null && !Array.isArray(arts))) {
        return true;
      }
      const artMeta = readOwnData(fm, 'articulationMetadata');
      if (artMeta === ACCESSOR || (artMeta !== undefined && artMeta !== null)) return true;
    }
    for (const field of ['kineticParts', 'atomicSpec', 'articulationMetadata', 'atomicMetadata', 'kineticMetadata']) {
      const val = readOwnData(src, field);
      if (val === ACCESSOR) return true;
      if (field === 'kineticParts') {
        if (hasNonEmptyArray(val) || (val !== undefined && val !== null && !Array.isArray(val))) return true;
      } else if (val !== undefined && val !== null) {
        return true;
      }
    }
  }
  const slots = readOwnData(layout, 'slots');
  if (Array.isArray(slots)) {
    for (let i = 0; i < slots.length; i += 1) {
      const s = slots[i];
      if (!s || typeof s !== 'object') continue;
      if (readOwnData(s, 'portId') !== undefined || readOwnData(s, 'node') !== undefined) return true;
    }
  }
  const kit = readOwnData(entry, 'roomKit');
  const variants = kit && kit !== ACCESSOR ? readOwnData(kit, 'variants') : undefined;
  if (Array.isArray(variants)) {
    for (let i = 0; i < variants.length; i += 1) {
      const v = variants[i];
      if (!v || typeof v !== 'object') continue;
      if (readOwnData(v, 'portId') !== undefined || readOwnData(v, 'node') !== undefined) return true;
    }
  }
  return false;
}

function declarationSnapshot(entry) {
  const fields = [
    'buildingMeta',
    'architecture',
    'furnishingMeta',
    'atomicSpec',
    'kineticParts',
    'articulationMetadata',
    'atomicMetadata',
    'kineticMetadata',
    'roomKit',
    'shellSpec',
    'colliders',
    'craftTier',
  ];
  const out = {};
  for (let i = 0; i < fields.length; i += 1) {
    const f = fields[i];
    const v = readOwnData(entry, f);
    if (v !== undefined) out[f] = v;
  }
  return out;
}

function resolveBuiltRoot(handle) {
  if (!handle || typeof handle !== 'object' || Array.isArray(handle)) return undefined;
  const obj = readOwnData(handle, 'object3D');
  if (obj === ACCESSOR) return ACCESSOR;
  if (obj && typeof obj === 'object' && !Array.isArray(obj) && (obj.isObject3D || Array.isArray(obj.children))) {
    return obj;
  }
  if (handle.isObject3D || Array.isArray(handle.children)) return handle;
  return undefined;
}

function buildCacheKey({ entry, entryId, variantKey, lod, interiorMode, shellOnly, review, scale, hasArch,
  strictFixtures, worldId, hostId, reviewBasis, sweepBlocked, accessBlocked, boundsFor, resolveRoot, explicitRoot }) {
  const declDigest = computeDeterministicHash128(safeStableStringify(declarationSnapshot(entry)));
  const basis = {
    v: 1,
    entryId,
    variantKey,
    lod,
    interiorMode,
    shellOnly,
    review,
    scale: hasArch || review ? scale : null,
    strictFixtures,
    worldId: worldId ?? null,
    hostId: hostId ?? null,
    reviewBasis: reviewBasis === undefined ? null : reviewBasis,
    probes: {
      sweep: probeToken(sweepBlocked),
      access: probeToken(accessBlocked),
      boundsFor: probeToken(boundsFor),
      resolveRoot: probeToken(resolveRoot),
      root: probeToken(explicitRoot),
    },
    declDigest,
  };
  const digest = computeDeterministicHash128(safeStableStringify(basis));
  return `bv_${variantKey ?? entryId ?? 'entry'}_${digest}`;
}

function hasUnverifiedSweep(fixtures) {
  if (!fixtures || typeof fixtures !== 'object') return false;
  for (const field of ['articulations', 'actuators']) {
    const list = readOwnData(fixtures, field);
    if (!Array.isArray(list)) continue;
    for (let i = 0; i < list.length; i += 1) {
      const part = list[i];
      const sweep = part && typeof part === 'object' ? readOwnData(part, 'sweep') : undefined;
      if (sweep && sweep !== ACCESSOR && typeof sweep === 'object' && readOwnData(sweep, 'status') === 'unverified') {
        return true;
      }
    }
  }
  return false;
}

function readCachedResult(cached, entryId, expectedCacheKey, expectedVariantKey, expectsFixtures, enforceSweeps) {
  if (!cached) return { hit: false };
  if (typeof cached !== 'object') {
    if (expectsFixtures) return { hit: true, ok: false, cached, status: 'unverified', reason: 'unverified_cache' };
    return { hit: true, ok: true, cached, status: 'passed' };
  }
  const userData = readOwnData(cached, 'userData');
  if (userData === ACCESSOR) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'invalid_cache_entry' };
  }
  const hasUserObj = Boolean(userData && typeof userData === 'object');
  const interiorMeta = hasUserObj ? readOwnData(userData, 'interiorMeta') : undefined;
  if (interiorMeta === ACCESSOR) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'invalid_cache_entry' };
  }
  const hasMetaObj = Boolean(interiorMeta && typeof interiorMeta === 'object');

  const directKey = readOwnData(cached, 'cacheKey');
  const metaKey = hasMetaObj ? readOwnData(interiorMeta, 'cacheKey') : undefined;
  const userKey = hasUserObj ? readOwnData(userData, 'cacheKey') : undefined;
  if (directKey === ACCESSOR || metaKey === ACCESSOR || userKey === ACCESSOR) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'invalid_cache_entry' };
  }
  if ((directKey !== undefined && directKey !== expectedCacheKey) ||
      (metaKey !== undefined && metaKey !== expectedCacheKey) ||
      (userKey !== undefined && userKey !== expectedCacheKey)) {
    return { hit: false };
  }

  const directReport = readOwnData(cached, 'report');
  const metaReport = hasMetaObj ? readOwnData(interiorMeta, 'architecture') : undefined;
  if (directReport === ACCESSOR || metaReport === ACCESSOR) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'invalid_cache_entry' };
  }
  const cachedReport = directReport !== undefined ? directReport : metaReport;

  const cachedLayout = readOwnData(cached, 'layout');
  const directVariant = readOwnData(cached, 'variantKey');
  const layoutVariant = cachedLayout && cachedLayout !== ACCESSOR ? readOwnData(cachedLayout, 'variantKey') : undefined;
  const metaVariant = hasMetaObj ? readOwnData(interiorMeta, 'variantKey') : undefined;
  const cachedVariant = directVariant !== undefined ? directVariant : layoutVariant !== undefined ? layoutVariant : metaVariant;
  if (expectedVariantKey !== null && cachedVariant !== undefined && cachedVariant !== expectedVariantKey) {
    return { hit: false };
  }

  const directFixtures = readOwnData(cached, 'fixtures');
  const reportFixtures = cachedReport && typeof cachedReport === 'object' ? readOwnData(cachedReport, 'fixtures') : undefined;
  const layoutFixtures = cachedLayout && cachedLayout !== ACCESSOR ? readOwnData(cachedLayout, 'fixtures') : undefined;
  const metaFixtures = hasMetaObj ? readOwnData(interiorMeta, 'fixtures') : undefined;
  if (directFixtures === ACCESSOR || reportFixtures === ACCESSOR || layoutFixtures === ACCESSOR || metaFixtures === ACCESSOR) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'invalid_cache_entry' };
  }
  const cachedFixtures = directFixtures !== undefined
    ? directFixtures
    : reportFixtures !== undefined
      ? reportFixtures
      : layoutFixtures !== undefined ? layoutFixtures : metaFixtures;

  if (cachedFixtures && typeof cachedFixtures === 'object') {
    const cachedEntryId = readOwnData(cachedFixtures, 'entryId');
    if (cachedEntryId === ACCESSOR) {
      return { hit: true, ok: false, cached, status: 'unverified', reason: 'invalid_cache_entry' };
    }
    if (cachedEntryId !== undefined && cachedEntryId !== entryId) return { hit: false };
  }

  const directGaps = readOwnData(cached, 'fixtureGaps');
  const reportGaps = cachedReport && typeof cachedReport === 'object' ? readOwnData(cachedReport, 'fixtureGaps') : undefined;
  const layoutGaps = cachedLayout && cachedLayout !== ACCESSOR ? readOwnData(cachedLayout, 'fixtureGaps') : undefined;
  const metaGaps = hasMetaObj ? readOwnData(interiorMeta, 'fixtureGaps') : undefined;
  if (directGaps === ACCESSOR || reportGaps === ACCESSOR || layoutGaps === ACCESSOR || metaGaps === ACCESSOR) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'invalid_cache_entry' };
  }
  const cachedGaps = directGaps !== undefined
    ? directGaps
    : reportGaps !== undefined
      ? reportGaps
      : layoutGaps !== undefined ? layoutGaps : metaGaps;

  const cachedOk = readOwnData(cached, 'ok');
  const cachedStatus = cachedReport && typeof cachedReport === 'object' ? readOwnData(cachedReport, 'status') : undefined;
  if (cachedOk === ACCESSOR || cachedStatus === ACCESSOR) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'invalid_cache_entry' };
  }
  if (cachedOk === false || cachedStatus === 'failed' || cachedStatus === 'unverified') {
    const status = cachedStatus === 'failed' ? 'failed' : cachedStatus === 'unverified' ? 'unverified' : 'failed';
    return { hit: true, ok: false, cached, status, report: cachedReport, fixtures: cachedFixtures, fixtureGaps: cachedGaps };
  }
  if (cachedReport !== undefined && cachedStatus !== 'passed') {
    return { hit: true, ok: false, cached, status: 'unverified', report: cachedReport, fixtures: cachedFixtures, fixtureGaps: cachedGaps };
  }
  if (expectsFixtures && cachedFixtures === undefined) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'unverified_cache', report: cachedReport, fixtureGaps: cachedGaps };
  }
  if (enforceSweeps && hasUnverifiedSweep(cachedFixtures)) {
    return { hit: true, ok: false, cached, status: 'unverified', reason: 'missing_probe', report: cachedReport, fixtures: cachedFixtures, fixtureGaps: cachedGaps };
  }
  return { hit: true, ok: true, cached, status: 'passed', report: cachedReport, fixtures: cachedFixtures, fixtureGaps: cachedGaps };
}

function mergeFailureReport(report, reason, fixtureGaps, entryId) {
  const isFailure =
    reason === 'failed' ||
    reason === 'fixture-binding-failed' ||
    (typeof reason === 'string' && reason.startsWith('invalid'));
  const combined = report?.status === 'failed' || isFailure ? 'failed' : 'unverified';
  const baseFindings = Array.isArray(report?.findings) ? report.findings : [];
  const merged = [...baseFindings];
  if (Array.isArray(fixtureGaps)) {
    for (let i = 0; i < fixtureGaps.length; i += 1) {
      const g = fixtureGaps[i];
      if (!g || typeof g !== 'object') continue;
      const code = g.reason;
      const subjectId = g.target ?? entryId;
      if (!merged.some(x => x.code === code && x.subjectId === subjectId)) {
        merged.push({ code, subjectId, scope: g.scope, detail: g.detail });
      }
    }
  }
  if (!merged.length && reason) {
    merged.push({ code: reason, subjectId: entryId });
  }
  return report ? { ...report, status: combined, findings: merged } : { status: combined, findings: merged };
}

export function hasArchitecture(entry) {
  return Object.hasOwn(entry,'roomKit') || Object.hasOwn(entry,'architecture');
}

/**
 * Single synchronous build path for world hydration and engineering inspection.
 * Builders receive ctx.layout before constructing the shell and return its
 * variantKey on interiorMeta. Fixture bindings are compiled from the built
 * root, handle, grid and sweep probe returned by `verify` (never before build).
 * When `review` is true the caller owns the handle even on failure; otherwise a
 * failed or unverified build disposes its handle before returning.
 */
export function buildBuildingVisual(entry,context,request={}) {
  const req = request && typeof request === 'object' ? request : {};
  const rawId = readOwnData(entry, 'assetId') ?? readOwnData(entry, 'id');
  const entryId = rawId === ACCESSOR ? undefined : rawId;
  const hasArch = hasArchitecture(entry);

  const reqFields = [
    'worldSeed', 'regionId', 'placementId', 'generatorVersion', 'overrides', 'lookup',
    'review', 'scale', 'blocked', 'fixtureBlocked', 'accessBlocked', 'boundsFor',
    'worldId', 'hostId', 'strictFixtures', 'resolveRoot', 'root', 'reviewBasis',
  ];
  const opts = {};
  for (let i = 0; i < reqFields.length; i += 1) {
    const name = reqFields[i];
    const val = readOwnData(req, name);
    if (val === ACCESSOR) {
      return {
        ok: false, handle: null, grid: undefined, layout: undefined,
        report: { status: 'failed', findings: [{ code: 'invalid_request', subjectId: entryId }] },
        cached: undefined, cacheKey: undefined, fixtures: undefined, fixtureGaps: undefined,
      };
    }
    opts[name] = val;
  }

  const review = opts.review === undefined ? false : opts.review;
  const scale = opts.scale === undefined ? 1 : opts.scale;
  const {
    worldSeed, regionId, placementId, generatorVersion, overrides, lookup,
    boundsFor, worldId, hostId, strictFixtures, resolveRoot, root: explicitRoot, reviewBasis,
  } = opts;
  if (typeof review !== 'boolean' || (strictFixtures !== undefined && typeof strictFixtures !== 'boolean') ||
      (resolveRoot !== undefined && resolveRoot !== null && !isSyncFunction(resolveRoot))) {
    const code = resolveRoot !== undefined && resolveRoot !== null && !isSyncFunction(resolveRoot)
      ? 'invalid_root_resolver'
      : 'invalid_request';
    return {
      ok: false, handle: null, grid: undefined, layout: undefined,
      report: { status: 'failed', findings: [{ code, subjectId: entryId }] },
      cached: undefined, cacheKey: undefined, fixtures: undefined, fixtureGaps: undefined,
    };
  }

  // BuildingSurvey expects a 3-arg cell probe (x,y,z), whereas FixtureBindings
  // and ActuatorSweep expect a 1-arg AABB probe ({min,max}). Keep them separate
  // unless explicit `accessBlocked` / `fixtureBlocked` are provided.
  const isCellProbe = typeof opts.blocked === 'function' && opts.blocked.length >= 2;
  const accessBlocked = opts.accessBlocked !== undefined ? opts.accessBlocked : (isCellProbe ? opts.blocked : undefined);
  const sweepBlocked = opts.fixtureBlocked !== undefined
    ? opts.fixtureBlocked
    : (opts.blocked !== undefined && !isCellProbe ? opts.blocked : undefined);

  const lodRaw = readOwnData(context, 'lodLevel');
  const lod = lodRaw !== undefined && lodRaw !== ACCESSOR ? lodRaw : (readOwnData(context, 'lod') ?? 0);
  const interiorModeRaw = readOwnData(context, 'interiorMode');
  const interiorMode = interiorModeRaw !== ACCESSOR ? (interiorModeRaw ?? null) : null;
  const shellOnly = Boolean(readOwnData(context, 'shellOnly'));
  const hasExplicitReviewInputs =
    review === true ||
    opts.blocked !== undefined ||
    opts.fixtureBlocked !== undefined ||
    opts.accessBlocked !== undefined ||
    boundsFor !== undefined ||
    resolveRoot !== undefined ||
    explicitRoot !== undefined ||
    strictFixtures !== undefined ||
    worldId !== undefined ||
    hostId !== undefined ||
    reviewBasis !== undefined;

  let handle, grid, layout, report, cached, cachedState, cacheKey, failure;
  let builtRoot, measuredGrid, rootError;

  function verify(candidate) {
    layout = candidate;
    const variantKey = layout?.variantKey ?? null;
    const expectsFixtures = hasFixtureDeclaration(entry, null, layout) || strictFixtures === true;
    cacheKey = buildCacheKey({
      entry, entryId, variantKey, lod: lod === ACCESSOR ? 0 : lod, interiorMode, shellOnly,
      review, scale, hasArch, strictFixtures: strictFixtures === true,
      worldId, hostId, reviewBasis, sweepBlocked, accessBlocked, boundsFor, resolveRoot, explicitRoot,
    });
    if (typeof lookup === 'function') {
      const legacyOk = !hasExplicitReviewInputs && !hasFixtureDeclaration(entry, null, layout) &&
        !(hasArch && (scale !== 1 || lod !== 0));
      let hit = lookup(cacheKey, { variantKey, cacheKey });
      if (!hit && legacyOk && cacheKey !== layout?.variantKey) {
        hit = lookup(layout?.variantKey);
      }
      if (hit) {
        const enforceSweeps = Boolean(layout) || hasArch || review || strictFixtures === true || sweepBlocked !== undefined;
        const state = readCachedResult(hit, entryId, cacheKey, variantKey, expectsFixtures, enforceSweeps);
        if (state.hit) {
          cached = state.cached;
          cachedState = state;
          if (!state.ok) return { status: state.status, cached: true };
          return {
            status: 'passed',
            cached: true,
            ...(state.fixtures !== undefined ? { fixtures: state.fixtures } : {}),
            ...(state.fixtureGaps !== undefined ? { fixtureGaps: state.fixtureGaps } : {}),
          };
        }
      }
    }
    try {
      let multiple = false;
      handle = entry.buildVisual({
        ...context,
        ...(layout ? { layout } : {}),
        inspectGrid(g, key = 'root') {
          if (key !== 'root') return;
          if (grid && grid !== g) multiple = true;
          grid = g;
        },
      });
      if (multiple) grid = null;
      if (review || hasArch) {
        report = surveyBuilding(entry, handle, grid, layout, {
          scale,
          retain: !review,
          ...(accessBlocked !== undefined ? { blocked: accessBlocked } : {}),
        });
      }
      builtRoot = resolveRoot ? resolveRoot(handle, layout) : (explicitRoot !== undefined ? explicitRoot : resolveBuiltRoot(handle));
      if (builtRoot === ACCESSOR || (resolveRoot && builtRoot && typeof builtRoot === 'object' && typeof builtRoot.then === 'function')) {
        if (builtRoot && typeof builtRoot.catch === 'function') builtRoot.catch(() => {});
        builtRoot = undefined;
        rootError = 'invalid_root';
        return { status: 'failed' };
      }
      measuredGrid = grid ? (typeof grid.solid === 'function' ? grid : (buildingGrid(grid, handle) ?? grid)) : undefined;
      if (report && report.status !== 'passed') return report;
      const evidence = report ? { ...report } : { status: 'passed' };
      if (builtRoot !== undefined) evidence.root = builtRoot;
      if (handle !== undefined) evidence.handle = handle;
      if (measuredGrid !== undefined) evidence.grid = measuredGrid;
      if (sweepBlocked !== undefined) evidence.blocked = sweepBlocked;
      return evidence;
    } catch (error) {
      failure = error;
      return false;
    }
  }

  let ok, reason, fixtures, fixtureGaps;
  if (Object.hasOwn(entry, 'roomKit')) {
    const kit = compileRoomKit(entry.roomKit);
    const rng = createRegionRngStreams({ worldSeed, regionId, generatorVersion }).settlement;
    const layoutRequest = { placementId, rng, overrides, entry, verify };
    if (boundsFor !== undefined) layoutRequest.boundsFor = boundsFor;
    if (worldId !== undefined) layoutRequest.worldId = worldId;
    if (hostId !== undefined) layoutRequest.hostId = hostId;
    if (strictFixtures !== undefined) layoutRequest.strictFixtures = strictFixtures;
    const resolved = resolveLayout(kit, layoutRequest);
    ok = resolved.ok === true;
    reason = rootError ?? resolved.reason;
    if (cachedState) {
      fixtures = cachedState.fixtures;
      fixtureGaps = cachedState.fixtureGaps;
      if (cachedState.report !== undefined) report = cachedState.report;
      if (cachedState.reason) reason = cachedState.reason;
    } else if (!rootError) {
      fixtures = resolved.fixtures;
      fixtureGaps = ok ? resolved.fixtureGaps : resolved.gaps;
    }
  } else {
    const result = verify();
    if (cachedState) {
      ok = cachedState.ok;
      reason = cachedState.reason ?? (ok ? undefined : cachedState.status);
      fixtures = cachedState.fixtures;
      fixtureGaps = cachedState.fixtureGaps;
      if (cachedState.report !== undefined) report = cachedState.report;
    } else if (rootError) {
      ok = false;
      reason = rootError;
    } else {
      ok = result === true || (Boolean(result) && typeof result === 'object' && result.status === 'passed');
      if (!ok && result && typeof result === 'object') {
        reason = result.status === 'failed' ? 'failed' : 'unverified';
      }
      const hasDecl = hasFixtureDeclaration(entry, handle, undefined);
      const shouldCompile = !failure && handle !== undefined && handle !== null &&
        (hasDecl || strictFixtures === true || sweepBlocked !== undefined || boundsFor !== undefined);
      if (shouldCompile && (ok || review)) {
        const input = { entry };
        if (builtRoot !== undefined) input.root = builtRoot;
        if (handle !== undefined) input.handle = handle;
        if (measuredGrid !== undefined) input.grid = measuredGrid;
        if (sweepBlocked !== undefined) input.blocked = sweepBlocked;
        if (boundsFor !== undefined) input.boundsFor = boundsFor;
        if (worldId !== undefined) input.worldId = worldId;
        if (hostId !== undefined) input.hostId = hostId;
        const evaluated = evaluateFixtureBindings(input, {
          strict: strictFixtures === true,
          hasLayout: false,
          hasBuiltHandle: true,
        });
        if (evaluated.ok === false) {
          ok = false;
          reason = evaluated.reason;
        } else {
          fixtures = evaluated.bindings;
          fixtureGaps = evaluated.gaps;
          const enforce = hasArch || review || strictFixtures === true || sweepBlocked !== undefined;
          if (enforce && evaluated.blocking) {
            ok = false;
            reason = evaluated.blockStatus === 'failed' ? 'fixture-binding-failed' : 'unverified';
          }
        }
      }
    }
  }

  if (failure) {
    try { handle?.dispose?.(); } catch {}
    throw failure;
  }
  if (!ok && (!cachedState || !cachedState.report || report?.status === 'passed')) {
    report = mergeFailureReport(report, reason, fixtureGaps, entryId);
  }
  if (report && (!cachedState || !cachedState.report)) {
    const includeFixtures = hasFixtureDeclaration(entry, handle, layout) ||
      (Array.isArray(fixtureGaps) && fixtureGaps.length > 0) ||
      !ok;
    if (includeFixtures && (fixtures !== undefined || fixtureGaps !== undefined)) {
      report = {
        ...report,
        ...(fixtures !== undefined ? { fixtures } : {}),
        ...(fixtureGaps !== undefined ? { fixtureGaps } : {}),
      };
    }
  }
  if (!cachedState && !ok && !review && handle) {
    handle.dispose?.();
    handle = null;
  }
  if (!ok && !review && layout && typeof layout === 'object') {
    layout = Object.freeze({ ...layout });
  }
  return { ok, handle, grid, layout, report, cached, cacheKey, fixtures, fixtureGaps };
}

// Do not retain the authoring grid or hand stale plan rooms to the furniture
// controller. Pinned slot IDs can be passed back as layoutOverrides on re-entry.
export function builtInteriorMeta(handle,layout,report) {
  const meta=handle.interiorMeta ?? {};
  return {...meta,layout,shellRooms:layout.rooms,variantKey:layout.variantKey,
    layoutOverrides:Object.fromEntries(layout.slots.map(s=>[s.id,s.variantId])),
    architecture:report};
}

// Reproduce one stable, placement-scoped sample for the gallery and the
// non-exhaustive inventory. Formal approval still checks every substitution.
export function buildInspectionVisual(entry,context={}) {
  if (!Object.hasOwn(entry,'roomKit')) return entry.buildVisual(context);
  const result=buildBuildingVisual(entry,context,{worldSeed:'architecture',regionId:'inspection',
    placementId:entry.id,review:true});
  if (!result.handle) throw Error('No inspection layout for '+entry.id);
  try {
    if (result.grid) context.inspectGrid?.(result.grid,'root');
    return result.handle;
  } catch (error) {
    result.handle.dispose?.();
    throw error;
  }
}
