import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { sortBodyGaps } from '../../core/creature_motion/BodyBindings.js';
import { compileFixtureBindings } from './FixtureBindings.js';

const reject = reason => ({ok:false,reason});
const key = value => typeof value === 'string' && value.trim() === value && value.length > 0;
const ACCESSOR = Symbol('layout_accessor');
const BUILT_CONTEXT_FIELDS = new Set(['root','handle','grid','blocked']);
const UNVERIFIED_SWEEP_REASONS = new Set([
  'missing_probe',
  'sweep_missing_probe',
  'sweep_missing_motion',
  'sweep_missing_bounds',
  'sweep_probe_budget',
  'sweep_numeric_range',
  'sweep_unknown_occupancy',
  'sweep_probe_error',
]);
const SOFT_GAP_REASONS = new Set([
  'missing_root',
  'missing_grid',
  'contact_unverified',
  'unsplit_articulation_metadata',
  'unsplit_port_node',
  'deferred_atomic_metadata',
  'deferred_kinetic_metadata',
  ...UNVERIFIED_SWEEP_REASONS,
]);

function readOwnData(obj, name) {
  if (!obj || typeof obj !== 'object') return undefined;
  const d = Object.getOwnPropertyDescriptor(obj, name);
  if (!d) return undefined;
  if (!Object.prototype.hasOwnProperty.call(d, 'value')) return ACCESSOR;
  return d.enumerable ? d.value : undefined;
}

function pins(overrides) {
  if (!overrides || ![Object.prototype,null].includes(Object.getPrototypeOf(overrides))) return null;
  const result = new Map();
  for (const id of Reflect.ownKeys(overrides)) {
    const d = Object.getOwnPropertyDescriptor(overrides,id);
    if (!key(id) || !d.enumerable || !key(d.value)) return null;
    result.set(id,d.value);
  }
  return result;
}

// WorldRngStreams.settlement is already scoped by world, generator and region.
// Address each draw independently. Pinning a finish cannot shift another draw.
function choose(rng, placementId, slot, options) {
  if (options.length === 1) return options[0];
  const u = rng.fork(JSON.stringify(['room-kit',placementId,slot.kind,slot.id])).nextFloat();
  if (!Number.isFinite(u) || u < 0 || u >= 1) throw RangeError('Invalid layout draw');
  return options[Math.floor(u*options.length)];
}

function landingAt([x,,z], [u,,v]) {
  const landing = Math.abs(x-u) > Math.abs(z-v)
    ? (x < u ? 'west' : 'east') : (z < v ? 'north' : 'south');
  return {landing, approach:{x,z}};
}

// InteriorCirculation blocks axis-aligned rectangles. At a diagonal the
// enclosing box of a whole run can cover both approach centres. Bound its
// four quadrants separately, keeping the exact polygon for the slab cutter.
function stairZones({x,z,hx,hz,polygon}) {
  if (!polygon) return [{x,z,hx,hz}];
  return polygon.map(([u,v]) => ({x:x/2+u/2,z:z/2+v/2,hx:hx/2,hz:hz/2}));
}

function assemble(root, plan, slots) {
  const rooms = plan.rooms.map(r => ({...r,stairs:[],doors:[...r.doors],windows:[...r.windows],fixed:[...r.fixed]}));
  const byRoom = new Map(rooms.map(r => [r.roomId,r]));
  const bySlot = new Map(slots.map(s => [s.id,s]));
  const connectors = plan.connectors.map(edge => {
    if (edge.kind !== 'stair') return edge;
    const {landings:points,opening} = bySlot.get(edge.id);
    const lower = landingAt(points[0],points[1]);
    const upper = landingAt(points.at(-1),points.at(-2));
    for (const rect of opening.flatMap(stairZones)) {
      byRoom.get(edge.from).stairs.push({...rect,...lower});
      byRoom.get(edge.to).stairs.push({...rect,...upper});
    }
    return {...edge,points};
  });
  for (const slot of slots) {
    if (slot.kind === 'window') byRoom.get(slot.roomId).windows.push(slot.zone);
    if (slot.kind === 'door') byRoom.get(slot.roomId).doors.push(slot.zone);
    if (slot.kind === 'column') byRoom.get(slot.roomId).fixed.push(slot.zone);
  }
  const obstacles = rooms.flatMap(({roomId,floorId,floorY,fixed,obstacles}) =>
    [...fixed,...obstacles].map(rect => ({roomId,floorId,floorY,...rect})));
  return {slots:[{...root,variantId:plan.id},...slots], rooms,connectors,targets:plan.targets,obstacles};
}

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// Verification is synchronous and fail-closed. The host owns any temporary
// grid/mesh and its release. No candidate enters a cache or save on this path.
function verifyBuild(verify, candidate) {
  try {
    const report = verify(candidate);
    if (report === true) return {failure:null,report:null};
    if (report === false) return {failure:'failed',report:null};
    if (report instanceof Promise) {
      report.catch(() => {});
      return {failure:'unverified',report:null};
    }
    if (!report || typeof report !== 'object') return {failure:'unverified',report:null};
    const thenProp = readOwnData(report, 'then');
    if (thenProp === ACCESSOR || typeof thenProp === 'function') return {failure:'unverified',report:null};
    const status = readOwnData(report, 'status');
    const ok = readOwnData(report, 'ok');
    if (status === ACCESSOR || ok === ACCESSOR) return {failure:'unverified',report:null};
    if (status === 'failed' || ok === false) return {failure:'failed',report};
    if (Object.hasOwn(report,'status')) return {failure:status === 'passed' ? null : 'unverified',report};
    return {failure:ok === true ? null : 'unverified',report};
  } catch {
    return {failure:'verification-error',report:null};
  }
}

function isMissingRootLayoutGap(gap) {
  return gap.scope === 'layout' && gap.reason === 'missing_slot_binding' && gap.detail.endsWith('(missing_root)');
}

function isUnverifiedLayoutGap(gap) {
  if (gap.scope !== 'layout' || gap.reason !== 'missing_slot_binding') return false;
  if (gap.detail.endsWith('(missing_root)')) return true;
  for (const reason of UNVERIFIED_SWEEP_REASONS) {
    if (gap.detail.endsWith(`(${reason})`)) return true;
  }
  return false;
}

/**
 * Shared fixture binding evaluation used by both `resolveLayout` and `buildBuildingVisual`.
 * Turns missing sweep probes on active movable parts into explicit `missing_probe` gaps so
 * callers never sign `passed` without sweep evidence, while keeping non-layout monolith
 * gaps non-blocking unless `strict` is enabled.
 */
export function evaluateFixtureBindings(input, options = {}) {
  const strict = options?.strict === true;
  const hasLayout = options?.hasLayout === true;
  const hasBuiltHandle = options?.hasBuiltHandle === true;
  const compiled = compileFixtureBindings(input);
  if (compiled.ok === false) return compiled;

  const extraGaps = [];
  for (const list of [compiled.bindings.articulations, compiled.bindings.actuators]) {
    for (let i = 0; i < list.length; i += 1) {
      const part = list[i];
      if (part?.sweep?.status === 'unverified') {
        const reason = part.sweep.reason ?? 'missing_probe';
        extraGaps.push({
          scope: 'sweep',
          target: part.node,
          reason,
          detail: `sweep unverified: ${reason}`,
        });
      }
    }
  }
  const gaps = extraGaps.length ? sortBodyGaps([...compiled.gaps, ...extraGaps]) : compiled.gaps;
  const hasRoot = input.root !== undefined && input.root !== null;

  let failedLayout = false;
  let unverifiedLayout = false;
  let failedSweep = false;
  let unverifiedSweep = extraGaps.length > 0;
  let failedContact = false;
  let unverifiedContact = false;
  let hasHardGap = false;
  let hasSoftGap = extraGaps.length > 0;

  for (let i = 0; i < gaps.length; i += 1) {
    const g = gaps[i];
    if (g.scope === 'layout') {
      if (isUnverifiedLayoutGap(g)) {
        hasSoftGap = true;
        if (hasRoot || hasBuiltHandle || !isMissingRootLayoutGap(g)) unverifiedLayout = true;
      } else {
        hasHardGap = true;
        failedLayout = true;
      }
    } else if (g.scope === 'sweep') {
      if (UNVERIFIED_SWEEP_REASONS.has(g.reason)) {
        hasSoftGap = true;
        unverifiedSweep = true;
      } else {
        hasHardGap = true;
        failedSweep = true;
      }
    } else if (g.scope === 'contact') {
      if (g.reason === 'missing_grid' || g.reason === 'contact_unverified') {
        hasSoftGap = true;
        unverifiedContact = true;
      } else {
        hasHardGap = true;
        failedContact = true;
      }
    } else if (g.scope === 'aperture') {
      hasHardGap = true;
      failedContact = true;
    } else if (
      SOFT_GAP_REASONS.has(g.reason) ||
      g.detail.endsWith('(missing_root)') ||
      (!hasRoot && g.scope === 'socket' && g.reason === 'missing_socket_part')
    ) {
      hasSoftGap = true;
    } else {
      hasHardGap = true;
    }
  }

  let status = 'passed';
  if (hasHardGap) status = 'failed';
  else if (hasSoftGap) status = 'unverified';

  let blocking = false;
  let blockStatus = 'passed';
  if (strict && gaps.length > 0) {
    blocking = true;
    blockStatus = hasHardGap ? 'failed' : 'unverified';
  } else if (hasLayout) {
    if (failedLayout || failedSweep || failedContact) {
      blocking = true;
      blockStatus = 'failed';
    } else if (unverifiedLayout || unverifiedSweep || unverifiedContact) {
      blocking = true;
      blockStatus = 'unverified';
    }
  } else if (failedSweep) {
    blocking = true;
    blockStatus = 'failed';
  } else if (unverifiedSweep) {
    blocking = true;
    blockStatus = 'unverified';
  }

  return Object.freeze({
    ok: true,
    status,
    blocking,
    blockStatus,
    bindings: compiled.bindings,
    gaps,
  });
}

function resolveFixtureContext(request, report) {
  const names = ['entry','root','handle','grid','blocked','boundsFor','worldId','hostId','strictFixtures'];
  const out = {};
  for (const name of names) {
    const reqVal = readOwnData(request, name);
    if (reqVal === ACCESSOR) return reject('invalid-layout');
    const repVal = name === 'strictFixtures' ? undefined : readOwnData(report, name);
    if (repVal === ACCESSOR) return reject('invalid-layout');
    out[name] = BUILT_CONTEXT_FIELDS.has(name)
      ? (repVal !== undefined ? repVal : reqVal)
      : (reqVal !== undefined ? reqVal : repVal);
  }
  if (out.strictFixtures !== undefined && typeof out.strictFixtures !== 'boolean') {
    return reject('invalid-layout');
  }
  if (out.root === undefined && out.handle && typeof out.handle === 'object' && !Array.isArray(out.handle)) {
    const obj = readOwnData(out.handle, 'object3D');
    if (obj === ACCESSOR) return reject('invalid-layout');
    if (obj && typeof obj === 'object' && !Array.isArray(obj) && (obj.isObject3D || Array.isArray(obj.children))) {
      out.root = obj;
    } else if (out.handle.isObject3D || Array.isArray(out.handle.children)) {
      out.root = out.handle;
    }
  }
  return out;
}

/**
 * overrides maps slot ids to saved or explicitly requested variant ids.
 * Restore a complete selection with Object.fromEntries(slots.map(s => [s.id,s.variantId])).
 * verify receives the read-only local-metre layout and variantKey for this build.
 * A rejected placement never retries with a different floor plan behind the caller's back.
 */
export function resolveLayout(kit, request) {
  try {
    const {placementId,rng,overrides = {},verify} = request ?? {};
    if (!key(placementId)) return reject('placement');
    if (!kit?.root || !Array.isArray(kit.plans)) return reject('kit');
    if (typeof rng?.fork !== 'function') return reject('rng');
    const selected = pins(overrides);
    if (!selected) return reject('overrides');
    const {root,plans} = kit;
    // Child overrides constrain only the chosen plan. A different wallpaper
    // must never switch the resident into a different house.
    const eligible = plans.filter(plan => selected.has(root.id)
      ? plan.id === selected.get(root.id) : plan.use !== 'legacy');
    if (!eligible.length) return reject('incompatible-layout');
    if (typeof verify !== 'function' || verify.constructor !== Function) return reject('unverified');

    const slots = [];
    let plan;
    try {
      plan = choose(rng,placementId,root,eligible);
      selected.delete(root.id);
      for (const part of plan.parts) {
        const choice = selected.has(part.id)
          ? part.options.find(o => o.variantId === selected.get(part.id))
          : choose(rng,placementId,part,part.options);
        if (!choice) return reject('incompatible-layout');
        selected.delete(part.id);
        slots.push(choice);
      }
      if (selected.size) return reject('incompatible-layout');
    } catch {
      return reject('rng');
    }
    const layout = assemble(root,plan,slots);
    const scope = key(rng.seedString) ? rng.seedString : '';
    const digest = computeDeterministicHash128(JSON.stringify(['room-layout/v1',scope,placementId,layout]));
    const candidate = freeze({variantKey:'room_' + digest,...layout});
    const {failure,report} = verifyBuild(verify,candidate);
    if (failure) return reject(failure);
    const cachedFlag = readOwnData(report, 'cached');
    if (cachedFlag === ACCESSOR) return reject('invalid-layout');
    const ctx = resolveFixtureContext(request,report);
    if (ctx.ok === false) return ctx;
    if (ctx.entry === undefined || ctx.entry === null) {
      return Object.freeze({ok:true,...candidate});
    }
    if (cachedFlag === true) {
      const cachedFixtures = readOwnData(report, 'fixtures');
      const cachedGaps = readOwnData(report, 'fixtureGaps');
      if (cachedFixtures === ACCESSOR || cachedGaps === ACCESSOR) return reject('invalid-layout');
      if (cachedFixtures === undefined) {
        return ctx.strictFixtures === true ? reject('unverified') : Object.freeze({ok:true,...candidate});
      }
      const gaps = Array.isArray(cachedGaps) ? cachedGaps : Object.freeze([]);
      return Object.freeze({ok:true,...candidate,fixtures:cachedFixtures,fixtureGaps:gaps});
    }
    const input = {entry:ctx.entry,layout:candidate};
    for (const name of ['root','handle','grid','blocked','boundsFor','worldId','hostId']) {
      if (ctx[name] !== undefined) input[name] = ctx[name];
    }
    const evaluated = evaluateFixtureBindings(input, {
      strict: ctx.strictFixtures === true,
      hasLayout: true,
      hasBuiltHandle: ctx.handle !== undefined && ctx.handle !== null,
    });
    if (evaluated.ok === false) return evaluated;
    if (evaluated.blocking) {
      const reason = evaluated.blockStatus === 'failed' ? 'fixture-binding-failed' : 'unverified';
      return Object.freeze({ok:false,reason,gaps:evaluated.gaps,fixtures:evaluated.bindings});
    }
    return Object.freeze({ok:true,...candidate,fixtures:evaluated.bindings,fixtureGaps:evaluated.gaps});
  } catch {
    return reject('invalid-layout');
  }
}
