const fail = reason => ({ok:false,reason});
const key = (hostId,portId) => JSON.stringify([hostId,portId]);
const name = s => typeof s === 'string' && s.length > 0 && s.length <= 256 && s.trim() === s;
const address = (hostId,portId) => name(hostId) && typeof portId === 'string' &&
  /^[a-z][a-z0-9_]{0,95}$/.test(portId);

// Commands, handlers, private payloads and accessor properties cannot cross
// the public projection boundary. Copy just the four primitive data fields.
function publicRow(input) {
  if (!input || Object.getPrototypeOf(input) !== Object.prototype || Reflect.ownKeys(input).length !== 4)
    return null;
  const row = {};
  for (const field of ['hostId','portId','revision','active']) {
    const d = Object.getOwnPropertyDescriptor(input,field);
    if (!d?.enumerable || !('value' in d)) return null;
    row[field] = d.value;
  }
  if (!address(row.hostId,row.portId) || !Number.isSafeInteger(row.revision) ||
      row.revision < 0 || typeof row.active !== 'boolean') return null;
  return Object.freeze(row);
}

function indexBindings(bindings) {
  if (!Array.isArray(bindings)) throw TypeError('Expected actuator bindings');
  const routes = new Map(), nodes = new Map(), names = new Set();
  for (const {hostId,portId,node,binding} of bindings) {
    if (!address(hostId,portId) || !name(node) || typeof binding?.setOpen !== 'function' ||
        (binding.nodes instanceof Map && binding.nodes.get(node)?.mode !== 'actuator'))
      throw TypeError('Invalid actuator binding');
    const id = key(hostId,portId);
    const used = nodes.get(binding) ?? new Set();
    if (routes.has(id) || used.has(node) || names.has(key(hostId,node)))
      throw TypeError('Ambiguous actuator binding');
    used.add(node);
    nodes.set(binding,used);
    names.add(key(hostId,node));
    routes.set(id,{binding,node});
  }
  return routes;
}

function verdict(result) {
  if (result instanceof Promise) result.catch(()=>{});
  return typeof result === 'boolean' ? result : null;
}

function drive({binding,node},active) {
  const result = binding.setOpen(node,active);
  // The existing kinetic driver returns void. An explicit refusal or an
  // asynchronous port cannot take part in a synchronous replay.
  if (result !== undefined && verdict(result) !== true) throw Error('Actuator refused target');
}

// Stage the entire route table before touching targets. Even the setter that
// threw may have changed its target. Undo in reverse order, through setOpen.
function project(changes) {
  const undo = [];
  try {
    for (const [route,row] of changes) {
      const {binding,node,shown} = route;
      const target = binding.nodes instanceof Map ? binding.nodes.get(node)?.target : undefined;
      const before = target === undefined ? (shown?.active ?? false) : target === 1;
      undo.push([route,before]);
      drive(route,row.active);
    }
  } catch {
    let restored = true;
    for (const [route,active] of undo.reverse()) {
      try { drive(route,active); }
      catch {
        // An uncertain target must be re-driven even by a duplicate receipt.
        route.shown = undefined;
        restored = false;
      }
    }
    return fail(restored ? 'projection_failed' : 'rollback_failed');
  }
  for (const [route,row] of changes) route.shown = row;
  return {ok:true};
}

/**
 * One transient projection per world/viewer. Bindings are trusted local
 * {hostId,portId,node,binding}[] with fresh actuators at rest. The host policy
 * canSee(hostId,portId) must approve on receipt and again on region rebuild.
 * The host supplies a monotone control revision per address. Inventory revision
 * alone need not change when a control is reset. The renderer owns the bindings,
 * their damping clock and disposal. No visual completion issues a command.
 */
export function createActuatorProjection({bindings,canSee}) {
  if (typeof canSee !== 'function') throw TypeError('Missing actuator visibility policy');
  let routes = indexBindings(bindings);
  const latest = new Map();
  let busy = false, disposed = false;

  function exclusive(action) {
    if (disposed) return fail('disposed');
    if (busy) return fail('busy');
    busy = true;
    try { return action(); }
    finally { busy = false; }
  }

  function visible(row) {
    try { return verdict(canSee(row.hostId,row.portId)); }
    catch { return null; }
  }

  function apply(input) {
    return exclusive(()=>{
      let row;
      try { row = publicRow(input); }
      catch { return fail('invalid_row'); }
      if (!row) return fail('invalid_row');
      if (!visible(row)) return fail('hidden');
      const id = key(row.hostId,row.portId);
      const route = routes.get(id), previous = latest.get(id);
      if (!route && !previous) return fail('unbound');
      if (previous && row.revision < previous.revision) return fail('stale');
      if (row.revision === previous?.revision) {
        if (row.active !== previous.active) return fail('revision_conflict');
        if (!route || route.shown === previous) return {ok:true,replay:true};
      }
      // Only known, visible controls can advance during a streaming gap.
      if (route) {
        const result = project([[route,row]]);
        if (!result.ok) return result;
      }
      latest.set(id,row);
      return route ? {ok:true} : {ok:true,deferred:true};
    });
  }

  function rebind(next) {
    return exclusive(()=>{
      let staged;
      try { staged = indexBindings(next); }
      catch { return fail('invalid_bindings'); }
      const changes = [];
      for (const [id,route] of staged) {
        const row = latest.get(id);
        if (!row) continue;
        const allowed = visible(row);
        if (allowed === null) return fail('visibility_failed');
        const old = routes.get(id);
        if (old?.binding === route.binding && old.node === route.node) route.shown = old.shown;
        if (allowed && route.shown !== row) changes.push([route,row]);
      }
      const result = project(changes);
      if (result.ok) routes = staged;
      return result;
    });
  }

  function dispose() {
    if (busy) return fail('busy');
    disposed = true;
    routes.clear();
    latest.clear();
    canSee = null;
    return {ok:true};
  }

  return Object.freeze({apply,rebind,dispose});
}
