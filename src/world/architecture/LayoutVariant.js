import { computeDeterministicHash128 } from '../../core/IdentityIds.js';
import { compileFixtureBindings } from './FixtureBindings.js';

const reject = reason => ({ok:false,reason});
const key = value => typeof value === 'string' && value.trim() === value && value.length > 0;
const ACCESSOR = Symbol('layout_accessor');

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

function resolveFixtureContext(request, report) {
  const names = ['entry','root','handle','grid','blocked','boundsFor','worldId','hostId','strictFixtures'];
  const out = {};
  for (const name of names) {
    const reqVal = readOwnData(request, name);
    if (reqVal === ACCESSOR) return reject('invalid-layout');
    const repVal = name === 'strictFixtures' ? undefined : readOwnData(report, name);
    if (repVal === ACCESSOR) return reject('invalid-layout');
    out[name] = reqVal !== undefined ? reqVal : repVal;
  }
  if (out.strictFixtures !== undefined && typeof out.strictFixtures !== 'boolean') {
    return reject('invalid-layout');
  }
  if (out.root === undefined && out.handle && typeof out.handle === 'object') {
    const obj = readOwnData(out.handle, 'object3D');
    if (obj && obj !== ACCESSOR && typeof obj === 'object' && (obj.isObject3D || Array.isArray(obj.children))) {
      out.root = obj;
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
    const ctx = resolveFixtureContext(request,report);
    if (ctx.ok === false) return ctx;
    if (ctx.entry === undefined || ctx.entry === null) {
      return Object.freeze({ok:true,...candidate});
    }
    const input = {entry:ctx.entry,layout:candidate};
    for (const name of ['root','handle','grid','blocked','boundsFor','worldId','hostId']) {
      if (ctx[name] !== undefined) input[name] = ctx[name];
    }
    const compiled = compileFixtureBindings(input);
    if (compiled.ok === false) return compiled;
    const hasRoot = ctx.root !== undefined && ctx.root !== null;
    const blockedByGap = compiled.gaps.some(g =>
      ctx.strictFixtures === true ||
      (g.scope === 'layout' && (hasRoot || !(g.reason === 'missing_slot_binding' && g.detail.endsWith('(missing_root)'))))
    );
    if (blockedByGap) {
      return Object.freeze({ok:false,reason:'fixture-binding-failed',gaps:compiled.gaps});
    }
    return Object.freeze({ok:true,...candidate,fixtures:compiled.bindings,fixtureGaps:compiled.gaps});
  } catch {
    return reject('invalid-layout');
  }
}
